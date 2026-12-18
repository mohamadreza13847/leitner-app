import type { Flashcard } from "../types";
export interface ClozeItem {
  answer: string;
  start: number;
  end: number;
}

export function parseClozeText(text: string): ClozeItem[] | null {
  const regex = /\[\[([^[\]]+)\]\]/g;
  const items: ClozeItem[] = [];

  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const answer = match[1].trim();

    if (!answer) {
      return null;
    }

    items.push({
      answer,
      start: match.index,
      end: regex.lastIndex,
    });
  }

  if (items.length === 0) {
    return null;
  }

  const remainingText = text.replace(regex, "");

  if (remainingText.includes("[[") || remainingText.includes("]]")) {
    return null;
  }

  return items;
}
export function createClozeQuestion(
  text: string,
  item: ClozeItem
): string {
  const before = text
    .slice(0, item.start)
    .replace(/\[\[([^[\]]+)\]\]/g, "$1");

  const after = text
    .slice(item.end)
    .replace(/\[\[([^[\]]+)\]\]/g, "$1");

  return before + "_____" + after;
}
export function createClozeCards(
  text: string,
  collectionId: string
): Flashcard[] | null {
  const items = parseClozeText(text);

  if (!items) {
    return null;
  }

  const groupId = crypto.randomUUID();
  const now = Date.now();

  return items.map((item) => ({
    id: crypto.randomUUID(),
    collectionId,
    question: createClozeQuestion(text, item),
    answer: text.replace(/\[\[|\]\]/g, ""),
    box: 1,
    nextReviewAt: now,
    createdAt: now,
    clozeGroupId: groupId,
    clozeId: crypto.randomUUID(),
    clozeText: text,
    clozeAnswer: item.answer,
  }));
}
export function reconcileClozeCards(
  existingCards: Flashcard[],
  newCards: Flashcard[]
): Flashcard[] {
  const oldCardsByAnswer = new Map<string, Flashcard[]>();

  for (const card of existingCards) {
    const answer = card.clozeAnswer;

    if (!answer) {
      continue;
    }

    const matchingCards = oldCardsByAnswer.get(answer) ?? [];
    matchingCards.push(card);
    oldCardsByAnswer.set(answer, matchingCards);
  }

  const groupId = existingCards[0]?.clozeGroupId;

  return newCards.map((newCard) => {
    const matchingCards = oldCardsByAnswer.get(
      newCard.clozeAnswer ?? ""
    );

    const oldCard = matchingCards?.shift();

    if (!oldCard) {
      return {
        ...newCard,
        clozeGroupId: groupId ?? newCard.clozeGroupId,
      };
    }

    return {
      ...newCard,
      id: oldCard.id,
      box: oldCard.box,
      nextReviewAt: oldCard.nextReviewAt,
      createdAt: oldCard.createdAt,
      clozeId: oldCard.clozeId,
      clozeGroupId: groupId ?? newCard.clozeGroupId,
    };
  });
}