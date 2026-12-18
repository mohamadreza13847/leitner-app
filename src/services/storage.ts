
import type {
  AppData,
  Collection,
  Flashcard,
  StudySession,
} from "../types";

export function getDefaultData(): AppData {
  return {
    collections: [],
    flashcards: [],
    sessions: [],
    settings: {
      theme: "light",
      testMode: false,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isValidSettings(value: unknown): value is AppData["settings"] {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.theme === "light" || value.theme === "dark") &&
    typeof value.testMode === "boolean"
  );
}

function isValidCollection(value: unknown): value is Collection {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt)
  );
}

function isValidFlashcard(value: unknown): value is Flashcard {
  if (!isRecord(value)) {
    return false;
  }

  const validBoxes = [1, 2, 3, 4, 5];

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.collectionId === "string" &&
    value.collectionId.trim().length > 0 &&
    typeof value.question === "string" &&
    value.question.trim().length > 0 &&
    typeof value.answer === "string" &&
    value.answer.trim().length > 0 &&
    typeof value.box === "number" &&
    validBoxes.includes(value.box) &&
    typeof value.nextReviewAt === "number" &&
    Number.isFinite(value.nextReviewAt) &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt)
  );
}

function isValidStudySession(value: unknown): value is StudySession {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.collectionId === "string" &&
    Array.isArray(value.cardIds) &&
    value.cardIds.every(
      (id: unknown) => typeof id === "string"
    ) &&
    typeof value.currentCardIndex === "number" &&
    Number.isInteger(value.currentCardIndex) &&
    value.currentCardIndex >= 0 &&
    value.currentCardIndex <= value.cardIds.length &&
    (value.phase === "question" || value.phase === "answer") &&
    typeof value.correctCount === "number" &&
    Number.isInteger(value.correctCount) &&
    value.correctCount >= 0 &&
    typeof value.incorrectCount === "number" &&
    Number.isInteger(value.incorrectCount) &&
    value.incorrectCount >= 0 &&
    typeof value.timeoutCount === "number" &&
    Number.isInteger(value.timeoutCount) &&
    value.timeoutCount >= 0 &&
    typeof value.changedBoxCount === "number" &&
    Number.isInteger(value.changedBoxCount) &&
    value.changedBoxCount >= 0 &&
    typeof value.startTime === "number" &&
    Number.isFinite(value.startTime) &&
    (value.endTime === null ||
      (typeof value.endTime === "number" &&
        Number.isFinite(value.endTime))) &&
    (value.currentCardDeadlineAt === null ||
      (typeof value.currentCardDeadlineAt === "number" &&
        Number.isFinite(value.currentCardDeadlineAt))) &&
    (value.status === "active" ||
      value.status === "completed" ||
      value.status === "stopped") &&
    (value.mode === "normal" || value.mode === "timed")
  );
}

function normalizeFlashcard(value: unknown): Flashcard | null {
  if (!isRecord(value)) {
    return null;
  }

  const now = Date.now();

  const normalized = {
    ...value,
    box:
      typeof value.box === "number" &&
      [1, 2, 3, 4, 5].includes(value.box)
        ? value.box
        : 1,
    nextReviewAt:
      typeof value.nextReviewAt === "number" &&
      Number.isFinite(value.nextReviewAt)
        ? value.nextReviewAt
        : now,
  };

  if (isValidFlashcard(normalized)) {
    return normalized;
  }

  return null;
}

const STORAGE_KEY = "leitner-app";

export function loadData(): AppData {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    if (storedData === null) {
      return getDefaultData();
    }

    const parsedData: unknown = JSON.parse(storedData);

    if (!isRecord(parsedData)) {
      return getDefaultData();
    }

    const collections = Array.isArray(parsedData.collections)
      ? parsedData.collections.filter(isValidCollection)
      : [];

    const flashcards = Array.isArray(parsedData.flashcards)
      ? parsedData.flashcards
          .map(normalizeFlashcard)
          .filter((card): card is Flashcard => card !== null)
          .filter((card) =>
            collections.some(
              (collection) => collection.id === card.collectionId
            )
          )
      : [];

    const sessions = Array.isArray(parsedData.sessions)
      ? parsedData.sessions.filter(isValidStudySession)
      : [];

    const settings = isValidSettings(parsedData.settings)
      ? parsedData.settings
      : getDefaultData().settings;

    return {
      collections,
      flashcards,
      sessions,
      settings,
    };
  } catch {
    return getDefaultData();
  }
}
export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}