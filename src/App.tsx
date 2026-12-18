import { useEffect, useState } from "react";
import type { AppData } from "./types";
import { loadData, saveData } from "./services/storage";
import "./App.css";
import type { Collection } from "./types";
import type { Flashcard } from "./types";
import { restoreActiveSession } from "./utils/study";
import {
  startStudySession,
  revealAnswer,
  timeoutCurrentCard,
   answerCurrentCard,
   getRemainingTime,
  shouldShowTimerWarning,
  stopStudySession,
  getSessionStatistics,
} from "./utils/study";
import FlashcardsPage from "./pages/FlashcardsPage";
import CollectionsPage from "./pages/CollectionPage";
import StudyPage from "./pages/StudyPage";
import AllCardsPage from "./pages/AllCardsPage";
import Settings from "./pages/Settings";
import type { FlashcardFormData } from "./features/flashcards/FlashcardForm";
import {
  createClozeCards,
  reconcileClozeCards,
} from "./utils/cloze";
import { Routes, Route, Link, Navigate } from "react-router";
function App() {
  const [appData, setAppData] = useState<AppData>(() => {
  const savedData = loadData();

    return {
      ...savedData,
      sessions: restoreActiveSession(savedData.sessions),
    };
  });
  const [currentTime, setCurrentTime] = useState(0);
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(() => {
    return localStorage.getItem("selectedCollectionId") ?? "";
    });
  const [selectedStudyCollectionId, setSelectedStudyCollectionId] =
    useState<string>(() => {
      return localStorage.getItem("selectedStudyCollectionId") ?? "";
    });
  const [studyMessage, setStudyMessage] = useState("");
  const activeSession =
  appData.sessions.find(
    (session) => session.status === "active"
  ) ?? null;
  const completedSession =
  [...appData.sessions]
    .reverse()
    .find((session) => session.status === "completed") ?? null;
  const sessionStatistics = completedSession
    ? getSessionStatistics(completedSession)
    : null;

  const currentSessionCard = activeSession
  ? appData.flashcards.find(
      (card) =>
        card.id === activeSession.cardIds[
          activeSession.currentCardIndex
        ]
    ) ?? null
  : null;
  const [editingFlashcardId, setEditingFlashcardId] = useState<string | null>(null);
  const [collectionError, setCollectionError] = useState<string | null>(null);
  useEffect(() => {
    saveData(appData);
  }, [appData]);
  useEffect(() => {
  localStorage.setItem("selectedCollectionId", selectedCollectionId);
}, [selectedCollectionId]);
  useEffect(() => {
    localStorage.setItem(
      "selectedStudyCollectionId",
      selectedStudyCollectionId
    );
  }, [selectedStudyCollectionId]);
  useEffect(() => {
  if (!activeSession || activeSession.mode !== "timed") {
    return;
  }

  const intervalId = window.setInterval(() => {
  const now = Date.now();
  setCurrentTime(now);

    if (
      activeSession.currentCardDeadlineAt === null ||
      now < activeSession.currentCardDeadlineAt
    ) {
      return;
    }

    setAppData((previousData) => {
      const session = previousData.sessions.find(
        (item) => item.id === activeSession.id
      );

      if (
        !session ||
        session.status !== "active" ||
        session.mode !== "timed" ||
        session.currentCardDeadlineAt === null ||
        now < session.currentCardDeadlineAt
      ) {
        return previousData;
      }

      const result = timeoutCurrentCard(
        previousData.flashcards,
        session,
        previousData.settings.testMode,
        now
      );

      return {
        ...previousData,
        flashcards: result.flashcards,
        sessions: previousData.sessions.map((item) =>
          item.id === session.id ? result.session : item
        ),
      };
    });
  }, 250);

  return () => {
    window.clearInterval(intervalId);
  };
}, [activeSession]);
function handleStartStudy(mode: "normal" | "timed") {
  if (!selectedStudyCollectionId) {
    setStudyMessage("ابتدا یک مجموعه انتخاب کنید.");
    return;
  }

  const result = startStudySession(
    appData.flashcards,
    appData.sessions,
    selectedStudyCollectionId,
    Date.now(),
    mode
  );

  if (result.session === null) {
    if (result.error === "active-session-exists") {
      setStudyMessage("یک جلسه مطالعه در حال اجراست.");
    } else if (result.nextReviewAt !== null) {
      setStudyMessage(
        `مرور بعدی در ${new Date(result.nextReviewAt).toLocaleString("fa-IR")} است.`
      );
    } else {
      setStudyMessage("هیچ کارتی برای مرور وجود ندارد.");
    }

    return;
  }

  const newSession = result.session;

  setAppData((previousData) => ({
    ...previousData,
    sessions: [...previousData.sessions, newSession],
  }));

  setStudyMessage("");
}
function handleDeleteFlashcard(cardId: string) {
  const shouldDelete = window.confirm(
    "آیا از حذف این فلش‌کارت مطمئن هستید؟"
  );

  if (!shouldDelete) {
    return;
  }

  setAppData((previousData) => ({
    ...previousData,
    flashcards: previousData.flashcards.filter(
      (card) => card.id !== cardId
    ),
    sessions: previousData.sessions.map((session) => ({
      ...session,
      cardIds: session.cardIds.filter((id) => id !== cardId),
    })),
  }));

  if (editingFlashcardId === cardId) {
    setEditingFlashcardId(null);
  }
}
function handleEditFlashcard(data: FlashcardFormData): boolean {
  if (editingFlashcardId === null) {
    return false;
  }
  const editingCard = appData.flashcards.find(
    (card) => card.id === editingFlashcardId
  );

  if (!editingCard) {
    return false;
  }
  if (editingCard.clozeGroupId && data.type === "cloze") {
    const existingGroup = appData.flashcards.filter(
      (card) => card.clozeGroupId === editingCard.clozeGroupId
    );

    const newCards = createClozeCards(
      data.text,
      editingCard.collectionId
    );

    if (!newCards) {
      return false;
    }

    const reconciledCards = reconcileClozeCards(
      existingGroup,
      newCards
    );

    setAppData((previousData) => ({
      ...previousData,
      flashcards: [
        ...previousData.flashcards.filter(
          (card) => card.clozeGroupId !== editingCard.clozeGroupId
        ),
        ...reconciledCards,
      ],
    }));

    setEditingFlashcardId(null);

    return true;
  }
 if (editingCard.clozeGroupId || data.type !== "normal") {
    return false;
  }

  setAppData((previousData) => ({
    ...previousData,
    flashcards: previousData.flashcards.map((card) =>
      card.id === editingFlashcardId
        ? {
            ...card,
            question: data.question,
            answer: data.answer,
          }
        : card
    ),
  }));

  setEditingFlashcardId(null);

  return true;
}
function handleAddFlashcard(data: FlashcardFormData): boolean {
  if (!selectedCollectionId) {
    alert("ابتدا یک مجموعه انتخاب کنید.");
    return false;
  }

  if (data.type === "normal") {
    const newFlashcard: Flashcard = {
      id: crypto.randomUUID(),
      collectionId: selectedCollectionId,
      question: data.question,
      answer: data.answer,
      box: 1,
      nextReviewAt: Date.now(),
      createdAt: Date.now(),
    };

    setAppData((previousData) => ({
      ...previousData,
      flashcards: [...previousData.flashcards, newFlashcard],
    }));

    return true;
  }

  const newCards = createClozeCards(data.text, selectedCollectionId);

  if (!newCards) {
    alert("متن جای خالی معتبر نیست.");
    return false;
  }

  setAppData((previousData) => ({
    ...previousData,
    flashcards: [...previousData.flashcards, ...newCards],
  }));

  return true;
}
function handleEditCollection(name: string): boolean {
  if (editingCollectionId === null) {
    return false;
  }

  const isDuplicate = appData.collections.some(
    (collection) =>
      collection.id !== editingCollectionId &&
      collection.name.trim().toLowerCase() === name.trim().toLowerCase()
  );

  if (isDuplicate) {
    setCollectionError("مجموعه‌ای با این نام وجود دارد.");
    return false;
  }

  setCollectionError(null);

  setAppData((previousData) => ({
    ...previousData,
    collections: previousData.collections.map((collection) =>
      collection.id === editingCollectionId
        ? { ...collection, name }
        : collection
    ),
  }));

  setEditingCollectionId(null);
  return true;
}
function handleAddCollection(name: string):boolean {
  const isDuplicate = appData.collections.some(
    (collection) =>
      collection.name.toLowerCase() === name.toLowerCase()
  );

  if (isDuplicate) {
    setCollectionError("مجموعه‌ای با این نام وجود دارد.");
    return false;
  }

  setCollectionError(null);

  const newCollection: Collection = {
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
  };

  setAppData((previousData) => ({
    ...previousData,
    collections: [...previousData.collections, newCollection],
  }))
  return true;
}
function handleDeleteCollection(collectionId: string) {
  const shouldDelete = window.confirm(
    "آیا از حذف این مجموعه و تمام کارت‌های آن مطمئن هستید؟"
  );

  if (!shouldDelete) {
    return;
  }
  if (selectedCollectionId === collectionId) {
    setSelectedCollectionId("");
  }
  setAppData((previousData) => ({
    ...previousData,

    collections: previousData.collections.filter(
      (collection) => collection.id !== collectionId
    ),

    flashcards: previousData.flashcards.filter(
      (card) => card.collectionId !== collectionId
    ),

    sessions: previousData.sessions.filter(
      (session) =>
        !(
          session.collectionId === collectionId &&
          session.status === "active"
        )
    ),
  }));

  setEditingCollectionId(null);
}
function handleStopStudy() {
  if (!activeSession) {
    return;
  }

  const stoppedSession = stopStudySession(activeSession);

  setAppData((previousData) => ({
    ...previousData,
    sessions: previousData.sessions.map((session) =>
      session.id === stoppedSession.id ? stoppedSession : session
    ),
  }));

  setStudyMessage("جلسه مطالعه متوقف شد.");
}
const remainingTime =
  activeSession?.mode === "timed" &&
  activeSession.currentCardDeadlineAt !== null
    ? getRemainingTime(
        activeSession.currentCardDeadlineAt,
        currentTime
      )
    : null;

const showTimerWarning =
  remainingTime !== null &&
  shouldShowTimerWarning(remainingTime);
  return (
    <div className={`app theme-${appData.settings.theme}`}>
      <nav className="main-nav">
        <Link to="/collections">مجموعه‌ها</Link>
        <Link to="/flashcards">فلش‌کارت‌ها</Link>
        <Link to="/study">جلسه مطالعه</Link>
        <Link to="/cards">همه کارت‌ها</Link>
        <Link to="/settings">تنظیمات</Link>
      </nav>
      <Routes>
      <Route
        path="*"
        element={<Navigate to="/collections" replace />}
      />
      <Route
        path="/collections"
        element={
          <CollectionsPage
            collections={appData.collections}
            flashcards={appData.flashcards}
            editingCollectionId={editingCollectionId}
            collectionError={collectionError}
            onClearCollectionError={() => setCollectionError(null)}
            onCancelEdit={() => setEditingCollectionId(null)}
            onSubmit={
              editingCollectionId === null
                ? handleAddCollection
                : handleEditCollection
            }
            onEdit={setEditingCollectionId}
            onDelete={handleDeleteCollection}
          />
        }
      />
      <Route
        path="/flashcards"
        element={
          <FlashcardsPage
            collections={appData.collections}
            flashcards={appData.flashcards}
            selectedCollectionId={selectedCollectionId}
            editingFlashcardId={editingFlashcardId}
            onSelectCollection={setSelectedCollectionId}
            onCancelEdit={() => setEditingFlashcardId(null)}
            onSubmit={
              editingFlashcardId === null
                ? handleAddFlashcard
                : handleEditFlashcard
            }
            onEdit={setEditingFlashcardId}
            onDelete={handleDeleteFlashcard}
          />
        }
      />
      <Route
        path="/study"
        element={
          <StudyPage
            activeSession={activeSession}
            currentSessionCard={currentSessionCard}
            completedSession={completedSession}
            sessionStatistics={sessionStatistics}
            studyMessage={studyMessage}
            remainingTime={remainingTime}
            showTimerWarning={showTimerWarning}
            onStartStudy={handleStartStudy}
            onStopStudy={handleStopStudy}
            collections={appData.collections}
            flashcards={appData.flashcards}
            selectedCollectionId={selectedStudyCollectionId}
            onSelectCollection={setSelectedStudyCollectionId}
            onRevealAnswer={() => {
              setAppData((previousData) => ({
                ...previousData,
                sessions: previousData.sessions.map((session) =>
                  session.id === activeSession?.id
                    ? revealAnswer(session)
                    : session
                ),
              }));
            }}
            onAnswerCurrentCard={(isCorrect) => {
              setAppData((previousData) => {
                const session = previousData.sessions.find(
                  (item) =>
                    item.id === activeSession?.id &&
                    item.status === "active" &&
                    item.phase === "answer"
                );
                console.log("Answer attempt:", {
                  sessionFound: Boolean(session),
                  phase: session?.phase,
                  status: session?.status,
                });
                if (!session) {
                  return previousData;
                }

                const result = answerCurrentCard(
                  previousData.flashcards,
                  session,
                  isCorrect,
                  previousData.settings.testMode
                );

                return {
                  ...previousData,
                  flashcards: result.flashcards,
                  sessions: previousData.sessions.map((item) =>
                    item.id === session.id ? result.session : item
                  ),
                };
              });
            }}
          />
        }
      />
      <Route
        path="/cards"
        element={
          <AllCardsPage
            flashcards={appData.flashcards}
            collections={appData.collections}
          />
        }
      />
      <Route
        path="/settings"
        element={
          <Settings
            settings={appData.settings}
            collections={appData.collections}
            flashcards={appData.flashcards}
           onImportData={(importedData) => {
            setAppData((previousData) => {
              const collectionIdMap = new Map<string, string>();

              const newCollections = importedData.collections.filter(
                (importedCollection) => {
                  const existingCollection = previousData.collections.find(
                    (collection) =>
                      collection.name.trim().toLowerCase() ===
                      importedCollection.name.trim().toLowerCase()
                  );

                  if (existingCollection) {
                    collectionIdMap.set(
                      importedCollection.id,
                      existingCollection.id
                    );
                    return false;
                  }

                  collectionIdMap.set(
                    importedCollection.id,
                    importedCollection.id
                  );
                  return true;
                }
              );

              const newFlashcards = importedData.flashcards.filter(
                (importedCard) => {
                  const targetCollectionId = collectionIdMap.get(
                    importedCard.collectionId
                  );

                  if (!targetCollectionId) {
                    return false;
                  }

                  return !previousData.flashcards.some(
                    (existingCard) =>
                      existingCard.collectionId === targetCollectionId &&
                      existingCard.question.trim() ===
                        importedCard.question.trim() &&
                      existingCard.answer.trim() === importedCard.answer.trim()
                  );
                }
              ).map((card) => ({
                ...card,
                collectionId: collectionIdMap.get(card.collectionId) ?? card.collectionId,
              }));

              return {
                ...previousData,
                collections: [...previousData.collections, ...newCollections],
                flashcards: [...previousData.flashcards, ...newFlashcards],
              };
            });
          }}
            onChangeTheme={(theme) => {
              setAppData((previousData) => ({
                ...previousData,
                settings: {
                  ...previousData.settings,
                  theme,
                },
              }));
            }}
            onToggleTestMode={(enabled) => {
              setAppData((previousData) => ({
                ...previousData,
                settings: {
                  ...previousData.settings,
                  testMode: enabled,
                },
              }));
            }}
            
          />
        }
      />
    </Routes>
  </div>
);
}

export default App;
