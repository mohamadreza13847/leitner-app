
import type { Flashcard } from "../../types";
interface FlashcardListProps {
  flashcards: Flashcard[];
  onEdit: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

function FlashcardList({
  flashcards,
  onEdit,
  onDelete,
}: FlashcardListProps) {
  if (flashcards.length === 0) {
    return <p>هنوز فلش‌کارتی در این مجموعه وجود ندارد.</p>;
  }

  return (
    <ul className="flashcard-list">
      {flashcards.map((card) => (
        <li key={card.id} className="flashcard-item">
          <h3 className="flashcard-item-question">{card.question}</h3>
            <p className="flashcard-item-answer">پاسخ: {card.answer}</p>
            <p className="flashcard-item-box">جعبه: {card.box}</p>

          <button
            type="button"
            onClick={() => onEdit(card.id)}
            >
            ویرایش
            </button>
          <button
            type="button"
            onClick={() => onDelete(card.id)}
            >
            حذف
            </button>
        </li>
      ))}
    </ul>
  );
}

export default FlashcardList;
