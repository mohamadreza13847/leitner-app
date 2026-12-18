
export interface Collection {
  id: string;
  name: string;
  createdAt: number;
}

export interface Flashcard {
  id: string;
  collectionId: string;
  question: string;
  answer: string;
  box: 1 | 2 | 3 | 4 | 5;
  nextReviewAt: number;
  createdAt: number;
  clozeGroupId?: string;
  clozeId?: string;
  clozeText?: string;
  clozeAnswer?: string;
}

export interface StudySession {
  id: string;
  collectionId: string;

  cardIds: string[];
  currentCardIndex: number;

  phase: "question" | "answer";

  correctCount: number;
  incorrectCount: number;
  timeoutCount: number;
  changedBoxCount: number;

  startTime: number;
  endTime: number | null;

  currentCardDeadlineAt: number | null;

  status: "active" | "completed" | "stopped";
  mode: "normal" | "timed";
}

export interface Settings {
  theme: "light" | "dark";
  testMode: boolean;
}

export interface AppData {
  collections: Collection[];
  flashcards: Flashcard[];
  sessions: StudySession[];
  settings: Settings;
}
