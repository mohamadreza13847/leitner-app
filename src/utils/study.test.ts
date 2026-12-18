
import type { Flashcard, StudySession } from "../types";
import {
  getDueCards,
  startStudySession,
  answerCurrentCard,
  revealAnswer,
  stopStudySession,
  getSessionStatistics,
  timeoutCurrentCard,
  getRemainingTime,
  shouldShowTimerWarning,
  restoreActiveSession,

} from "./study";

const now = 1000000;

const cards: Flashcard[] = [
  {
    id: "1",
    collectionId: "java",
    question: "Question 1",
    answer: "Answer 1",
    box: 1,
    nextReviewAt: 900000,
    createdAt: 0,
  },
  {
    id: "2",
    collectionId: "java",
    question: "Question 2",
    answer: "Answer 2",
    box: 2,
    nextReviewAt: 800000,
    createdAt: 0,
  },
  {
    id: "3",
    collectionId: "python",
    question: "Question 3",
    answer: "Answer 3",
    box: 1,
    nextReviewAt: 1100000,
    createdAt: 0,
  },
  {
    id: "4",
    collectionId: "java",
    question: "Question 4",
    answer: "Answer 4",
    box: 1,
    nextReviewAt: 1100000,
    createdAt: 0,
  },
];

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }

  console.log(`PASS: ${message}`);
}

// Test 1: Due cards selection and sorting
const dueCards = getDueCards(cards, "java", now);

assert(
  dueCards.length === 2 &&
    dueCards[0].id === "2" &&
    dueCards[1].id === "1",
  "Due cards are selected and sorted correctly"
);

// Test 2: Start a new session
const startResult = startStudySession(cards, [], "java", now);

assert(
  startResult.session !== null,
  "A session starts when due cards exist"
);

assert(
  startResult.session?.cardIds.join(",") === "2,1",
  "Session cards are ordered by review time"
);

assert(
  startResult.session?.currentCardIndex === 0 &&
    startResult.session.phase === "question" &&
    startResult.session.status === "active",
  "New session starts from the first question"
);

// Test 3: No due cards
const noDueResult = startStudySession(cards, [], "python", now);

assert(
  noDueResult.session === null &&
    noDueResult.nextReviewAt === 1100000,
  "No session starts and next review time is returned"
);

// Test 4: Prevent another active session
const activeSession: StudySession = {
  id: "session-1",
  collectionId: "java",
  cardIds: ["2", "1"],
  currentCardIndex: 0,
  phase: "question",
  correctCount: 0,
  incorrectCount: 0,
  timeoutCount: 0,
  changedBoxCount: 0,
  startTime: now,
  endTime: null,
  currentCardDeadlineAt: null,
  status: "active",
  mode: "normal",
};

const blockedResult = startStudySession(
  cards,
  [activeSession],
  "python",
  now
);

assert(
  blockedResult.session === null &&
    blockedResult.error === "active-session-exists",
  "Another active session is prevented"
);
const answerTestCard: Flashcard = {
  id: "answer-test",
  collectionId: "java",
  question: "What is Java?",
  answer: "A programming language",
  box: 1,
  nextReviewAt: 900000,
  createdAt: 800000,
};

const answerTestSession: StudySession = {
  id: "answer-session",
  collectionId: "java",
  cardIds: ["answer-test"],
  currentCardIndex: 0,
  phase: "answer",
  correctCount: 0,
  incorrectCount: 0,
  timeoutCount: 0,
  changedBoxCount: 0,
  startTime: now,
  endTime: null,
  currentCardDeadlineAt: null,
  status: "active",
  mode: "normal",
};

const answerResult = answerCurrentCard(
  [answerTestCard],
  answerTestSession,
  true,
  false,
  now
);

const updatedCard = answerResult.flashcards[0];

if (
  updatedCard.box === 2 &&
  answerResult.session.correctCount === 1 &&
  answerResult.session.changedBoxCount === 1
) {
  console.log("PASS: Correct answer updates the card and session");
} else {
  throw new Error("FAIL: Correct answer did not update correctly");
}
const incorrectTestCard: Flashcard = {
  id: "incorrect-test",
  collectionId: "java",
  question: "What is Java?",
  answer: "A programming language",
  box: 3,
  nextReviewAt: 900000,
  createdAt: 800000,
};

const incorrectTestSession: StudySession = {
  ...answerTestSession,
  id: "incorrect-session",
  cardIds: ["incorrect-test"],
};

const incorrectResult = answerCurrentCard(
  [incorrectTestCard],
  incorrectTestSession,
  false,
  false,
  now
);

const incorrectUpdatedCard = incorrectResult.flashcards[0];

if (
  incorrectUpdatedCard.box === 1 &&
  incorrectResult.session.incorrectCount === 1 &&
  incorrectResult.session.changedBoxCount === 1
) {
  console.log("PASS: Incorrect answer resets the card to box 1");
} else {
  throw new Error("FAIL: Incorrect answer did not update correctly");
}
const earlyAnswerSession: StudySession = {
  ...answerTestSession,
  id: "early-answer-session",
  phase: "question",
};

let earlyAnswerRejected = false;

try {
  answerCurrentCard(
    [answerTestCard],
    earlyAnswerSession,
    true,
    false,
    now
  );
} catch {
  earlyAnswerRejected = true;
}

if (earlyAnswerRejected) {
  console.log("PASS: Answer is rejected before revealing the answer");
} else {
  throw new Error("FAIL: Answer was accepted before revealing the answer");
}
const revealTestSession: StudySession = {
  ...answerTestSession,
  id: "reveal-session",
  phase: "question",
};

const revealedSession = revealAnswer(revealTestSession);

if (
  revealedSession.phase === "answer" &&
  revealedSession.currentCardIndex === 0 &&
  revealedSession.correctCount === 0 &&
  revealedSession.incorrectCount === 0
) {
  console.log("PASS: Answer is revealed without changing session progress");
} else {
  throw new Error("FAIL: Revealing answer changed session progress");
}
const stopTestSession: StudySession = {
  ...answerTestSession,
  id: "stop-session",
  correctCount: 2,
  incorrectCount: 1,
  currentCardIndex: 3,
};

const stoppedSession = stopStudySession(
  stopTestSession,
  now
);

if (
  stoppedSession.status === "stopped" &&
  stoppedSession.endTime === now &&
  stoppedSession.correctCount === 2 &&
  stoppedSession.incorrectCount === 1 &&
  stoppedSession.currentCardIndex === 3
) {
  console.log("PASS: Early stop preserves session progress");
} else {
  throw new Error("FAIL: Early stop did not preserve session progress");
}
const statisticsTestSession: StudySession = {
  ...answerTestSession,
  id: "statistics-session",
  cardIds: [
    "card-1",
    "card-2",
    "card-3",
    "card-4",
    "card-5",
    "card-6",
    "card-7",
    "card-8",
    "card-9",
    "card-10",
  ],
  correctCount: 7,
  incorrectCount: 3,
  changedBoxCount: 6,
  timeoutCount: 0,
  startTime: 1000000,
  endTime: 1300000,
};

const statistics = getSessionStatistics(statisticsTestSession);

if (
  statistics.totalCards === 10 &&
  statistics.correctCount === 7 &&
  statistics.incorrectCount === 3 &&
  statistics.successRate === 70 &&
  statistics.duration === 300000 &&
  statistics.changedBoxCount === 6
) {
  console.log("PASS: Session statistics are calculated correctly");
} else {
  throw new Error("FAIL: Session statistics are incorrect");
}
const timeoutTestCard: Flashcard = {
  ...answerTestCard,
  id: "timeout-card",
  box: 3,
};

const timeoutTestSession: StudySession = {
  ...answerTestSession,
  id: "timeout-session",
  cardIds: ["timeout-card"],
  phase: "question",
  mode: "timed",
  currentCardDeadlineAt: now + 15_000,
};

const timeoutResult = timeoutCurrentCard(
  [timeoutTestCard],
  timeoutTestSession,
  false,
  now + 15_000
);

const timeoutUpdatedCard = timeoutResult.flashcards[0];

if (
  timeoutUpdatedCard.box === 1 &&
  timeoutResult.session.incorrectCount === 1 &&
  timeoutResult.session.timeoutCount === 1 &&
  timeoutResult.session.status === "completed"
) {
  console.log("PASS: Timeout registers an incorrect answer");
} else {
  throw new Error("FAIL: Timeout did not update correctly");
}
const nextCardTestSession: StudySession = {
  ...answerTestSession,
  id: "next-card-session",
  cardIds: ["card-1", "card-2"],
  mode: "timed",
  currentCardIndex: 0,
};

const nextCardResult = answerCurrentCard(
  [
    { ...answerTestCard, id: "card-1" },
    { ...answerTestCard, id: "card-2" },
  ],
  nextCardTestSession,
  true,
  false,
  now
);

if (
  nextCardResult.session.currentCardIndex === 1 &&
  nextCardResult.session.currentCardDeadlineAt === now + 15_000
) {
  console.log("PASS: Next card receives a fresh 15-second deadline");
} else {
  throw new Error("FAIL: Next card deadline was not reset");
}
const deadline = now + 15_000;

const remaining15 = getRemainingTime(deadline, now);
const remaining5 = getRemainingTime(deadline, now + 10_000);
const remaining3 = getRemainingTime(deadline, now + 12_000);
const remaining0 = getRemainingTime(deadline, now + 15_000);

if (
  remaining15 === 15 &&
  remaining5 === 5 &&
  remaining3 === 3 &&
  remaining0 === 0
) {
  console.log("PASS: Remaining time is calculated correctly");
} else {
  throw new Error("FAIL: Remaining time calculation is incorrect");
}

if (
  !shouldShowTimerWarning(15) &&
  !shouldShowTimerWarning(10) &&
  shouldShowTimerWarning(5) &&
  shouldShowTimerWarning(3) &&
  !shouldShowTimerWarning(0)
) {
  console.log("PASS: Timer warning works in the final five seconds");
} else {
  throw new Error("FAIL: Timer warning is incorrect");
}
const timedSession: StudySession = {
  ...revealTestSession,
  mode: "timed",
  status: "active",
  currentCardDeadlineAt: 5000,
};

const restoredSessions = restoreActiveSession(
  [timedSession],
  10000
);

if (restoredSessions[0].currentCardDeadlineAt !== 25000) {
  throw new Error("FAIL: Timed session deadline should reset to 15 seconds");
}

console.log("PASS: Timed session timer resets after reload");