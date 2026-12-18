import type { Flashcard, StudySession } from "../types";
import { isCardDue } from "./leitner";

export function getDueCards(
  flashcards: Flashcard[],
  collectionId: string,
  currentTime: number = Date.now()
): Flashcard[] {
  return flashcards
    .filter(
      (card) =>
        card.collectionId === collectionId &&
        isCardDue(card.nextReviewAt, currentTime)
    )
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}
interface StartSessionResult {
  session: StudySession | null;
  nextReviewAt: number | null;
  error: "active-session-exists" | null;
}

export function startStudySession(
  flashcards: Flashcard[],
  sessions: StudySession[],
  collectionId: string,
  currentTime: number = Date.now(),
  mode: "normal" | "timed" = "normal"
): StartSessionResult {
  const activeSession = sessions.find(
    (session) => session.status === "active"
  );

  if (activeSession) {
    return {
      session: null,
      nextReviewAt: null,
      error: "active-session-exists",
    };
  }

  const dueCards = getDueCards(
    flashcards,
    collectionId,
    currentTime
  );

  if (dueCards.length === 0) {
    const nextReviewAt = flashcards
      .filter(
        (card) =>
          card.collectionId === collectionId &&
          card.nextReviewAt > currentTime
      )
      .reduce<number | null>(
        (nearest, card) =>
          nearest === null || card.nextReviewAt < nearest
            ? card.nextReviewAt
            : nearest,
        null
      );

    return {
      session: null,
      nextReviewAt,
      error: null,
    };
  }

  const session: StudySession = {
    id: crypto.randomUUID(),
    collectionId,
    cardIds: dueCards.map((card) => card.id),
    currentCardIndex: 0,
    phase: "question",
    correctCount: 0,
    incorrectCount: 0,
    timeoutCount: 0,
    changedBoxCount: 0,
    startTime: currentTime,
    endTime: null,
    currentCardDeadlineAt:
    mode === "timed" ? currentTime + 15_000 : null,
    mode,
    status: "active",
  };

  return {
    session,
    nextReviewAt: null,
    error: null,
  };
}

import { getNextBox, getNextReviewAt } from "./leitner";

interface AnswerResult {
  flashcards: Flashcard[];
  session: StudySession;
}

export function answerCurrentCard(
  flashcards: Flashcard[],
  session: StudySession,
  isCorrect: boolean,
  testMode: boolean,
  currentTime: number = Date.now()
): AnswerResult {
  if (
  session.status !== "active" ||
  session.phase !== "answer" ||
  session.currentCardIndex >= session.cardIds.length
  )  {
    throw new Error("No active card to answer.");
  }

  const currentCardId = session.cardIds[session.currentCardIndex];

  const currentCard = flashcards.find(
    (card) => card.id === currentCardId
  );

  if (!currentCard) {
    throw new Error("Current flashcard not found.");
  }

  const nextBox = getNextBox(currentCard.box, isCorrect);
  const boxChanged = nextBox !== currentCard.box;

  const updatedFlashcards = flashcards.map((card) =>
    card.id === currentCardId
      ? {
          ...card,
          box: nextBox,
          nextReviewAt: getNextReviewAt(
            nextBox,
            testMode,
            currentTime
          ),
        }
      : card
  );

  const nextIndex = session.currentCardIndex + 1;
  const isFinished = nextIndex >= session.cardIds.length;

  const updatedSession: StudySession = {
    ...session,
    currentCardIndex: nextIndex,
    phase: "question",
    correctCount: session.correctCount + (isCorrect ? 1 : 0),
    incorrectCount: session.incorrectCount + (isCorrect ? 0 : 1),
    changedBoxCount:
      session.changedBoxCount + (boxChanged ? 1 : 0),
    status: isFinished ? "completed" : "active",
    endTime: isFinished ? currentTime : null,
    currentCardDeadlineAt:
        !isFinished && session.mode === "timed"
        ? currentTime + 15_000
        : null,
    };

  return {
    flashcards: updatedFlashcards,
    session: updatedSession,
  };
}
export function timeoutCurrentCard(
  flashcards: Flashcard[],
  session: StudySession,
  testMode: boolean,
  currentTime: number = Date.now()
): AnswerResult {
  if (
    session.status !== "active" ||
    session.mode !== "timed" ||
    session.currentCardDeadlineAt === null ||
    currentTime < session.currentCardDeadlineAt ||
    session.currentCardIndex >= session.cardIds.length
  ) {
    throw new Error("Cannot timeout the current card.");
  }

    const timeoutSession: StudySession = {
    ...session,
    phase: "answer",
    };

    const result = answerCurrentCard(
    flashcards,
    timeoutSession,
    false,
    testMode,
    currentTime
    );

  return {
    flashcards: result.flashcards,
    session: {
      ...result.session,
      timeoutCount: session.timeoutCount + 1,
      currentCardDeadlineAt:
        result.session.status === "active"
          ? currentTime + 15_000
          : null,
    },
  };
}
export function revealAnswer(
  session: StudySession
): StudySession {
  if (
    session.status !== "active" ||
    session.phase !== "question" ||
    session.currentCardIndex >= session.cardIds.length
  ) {
    throw new Error("Cannot reveal answer in the current session state.");
  }

  return {
    ...session,
    phase: "answer",
  };
}
export function stopStudySession(
  session: StudySession,
  currentTime: number = Date.now()
): StudySession {
  if (session.status !== "active") {
    throw new Error("Cannot stop an inactive session.");
  }

  return {
    ...session,
    status: "stopped",
    endTime: currentTime,
    currentCardDeadlineAt: null,
  };
}
export interface SessionStatistics {
  totalCards: number;
  correctCount: number;
  incorrectCount: number;
  successRate: number;
  duration: number;
  changedBoxCount: number;
  timeoutCount: number;
}

export function getSessionStatistics(
  session: StudySession
): SessionStatistics {
  const answeredCount =
    session.correctCount + session.incorrectCount;

  const endTime = session.endTime ?? Date.now();

  const successRate =
    answeredCount === 0
      ? 0
      : (session.correctCount / answeredCount) * 100;

  return {
    totalCards: session.cardIds.length,
    correctCount: session.correctCount,
    incorrectCount: session.incorrectCount,
    successRate,
    duration: Math.max(0, endTime - session.startTime),
    changedBoxCount: session.changedBoxCount,
    timeoutCount: session.timeoutCount,
  };
}
export function getRemainingTime(
  deadlineAt: number,
  currentTime: number = Date.now()
): number {
  return Math.max(
    0,
    Math.ceil((deadlineAt - currentTime) / 1000)
  );
}

export function shouldShowTimerWarning(
  remainingTime: number
): boolean {
  return remainingTime > 0 && remainingTime <= 5;
}
export function restoreActiveSession(
  sessions: StudySession[],
  currentTime: number = Date.now()
): StudySession[] {
  return sessions.map((session) => {
    if (
      session.status === "active" &&
      session.mode === "timed"
    ) {
      return {
        ...session,
        currentCardDeadlineAt: currentTime + 15_000,
      };
    }

    return session;
  });
}