
import type { Flashcard } from "../types";

export function getNextBox(
  currentBox: Flashcard["box"],
  isCorrect: boolean
): Flashcard["box"] {
  if (!isCorrect) {
    return 1;
  }

  switch (currentBox) {
    case 1:
      return 2;
    case 2:
      return 3;
    case 3:
      return 4;
    case 4:
      return 5;
    case 5:
      return 5;
  }
}

export function getNextReviewAt(
  box: 1 | 2 | 3 | 4 | 5,
  testMode: boolean,
  currentTime: number = Date.now()
): number {
  const intervals = [1, 2, 4, 8, 16];

  const interval = intervals[box - 1];

  const duration = testMode
    ? interval * 60 * 1000
    : interval * 24 * 60 * 60 * 1000;

  return currentTime + duration;
}

export function isCardDue(
  nextReviewAt: number,
  currentTime: number = Date.now()
): boolean {
  return nextReviewAt <= currentTime;
}
