import type { Collection, Flashcard } from "../types";

interface BackupData {
  collections: Collection[];
  flashcards: Flashcard[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isCollection(value: unknown): value is Collection {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    value.id.trim() !== "" &&
    typeof value.name === "string" &&
    value.name.trim() !== "" &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt)
  );
}

function isFlashcard(value: unknown): value is Flashcard {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    value.id.trim() !== "" &&
    typeof value.collectionId === "string" &&
    value.collectionId.trim() !== "" &&
    typeof value.question === "string" &&
    value.question.trim() !== "" &&
    typeof value.answer === "string" &&
    value.answer.trim() !== "" &&
    typeof value.box === "number" &&
    Number.isInteger(value.box) &&
    value.box >= 1 &&
    value.box <= 5 &&
    typeof value.nextReviewAt === "number" &&
    Number.isFinite(value.nextReviewAt) &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt)
  );
}

export function isBackupData(value: unknown): value is BackupData {
  if (!isObject(value)) {
    return false;
  }

  if (
    !Array.isArray(value.collections) ||
    !Array.isArray(value.flashcards)
  ) {
    return false;
  }

  if (
    !value.collections.every(isCollection) ||
    !value.flashcards.every(isFlashcard)
  ) {
    return false;
  }

  const collectionIds = new Set(
    value.collections.map((collection) => collection.id)
  );

  return value.flashcards.every((card) =>
    collectionIds.has(card.collectionId)
  );
}