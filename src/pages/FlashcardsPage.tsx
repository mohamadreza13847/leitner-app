
import type { Collection, Flashcard } from "../types";
import FlashcardForm from "../features/flashcards/FlashcardForm";
import FlashcardList from "../features/flashcards/FlashcardList";
import type { FlashcardFormData } from "../features/flashcards/FlashcardForm";
import { useState } from "react";
interface FlashcardsPageProps {
  collections: Collection[];
  flashcards: Flashcard[];
  selectedCollectionId: string;
  editingFlashcardId: string | null;
  onSelectCollection: (id: string) => void;
  onSubmit: (data: FlashcardFormData) => boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCancelEdit: () => void;
}

function FlashcardsPage({
  collections,
  flashcards,
  selectedCollectionId,
  editingFlashcardId,
  onSelectCollection,
  onSubmit,
  onEdit,
  onDelete,
  onCancelEdit,
}: FlashcardsPageProps) {
  const selectedFlashcards = flashcards.filter(
    (card) => card.collectionId === selectedCollectionId
  );

  const editingFlashcard = flashcards.find(
    (card) => card.id === editingFlashcardId
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingFlashcardId, setDeletingFlashcardId] = useState<string | null>(null);
  const editingClozeGroup = editingFlashcard?.clozeGroupId
    ? flashcards.filter(
        (card) => card.clozeGroupId === editingFlashcard.clozeGroupId
        )
    : [];

  const initialClozeText = editingClozeGroup[0]?.clozeText ?? "";
  const deletingFlashcard = flashcards.find(
    (card) => card.id === deletingFlashcardId
    );
  if (collections.length === 0) {
    return (
        <main>
        <h2>فلش‌کارت‌ها</h2>

        <div className="empty-state">
            <h3>هنوز مجموعه‌ای نداری!</h3>
            <p>برای ساخت فلش‌کارت، ابتدا باید یک مجموعه ایجاد کنی.</p>
        </div>
        </main>
    );
  }
  return (
    <main>
      <h2>فلش‌کارت‌ها</h2>

      <select
        className="collection-select"
        value={selectedCollectionId}
        onChange={(event) => onSelectCollection(event.target.value)}
        >
        <option value="">انتخاب مجموعه</option>
        {collections.map((collection) => (
          <option key={collection.id} value={collection.id}>
            {collection.name}
          </option>
        ))}
      </select>

      <h2>ایجاد فلش‌کارت</h2>

     {selectedCollectionId === "" ? (
        <div className="empty-state">
            <h3>مجموعه‌ای انتخاب نشده است</h3>
            <p>برای مشاهده و مدیریت فلش‌کارت‌ها، ابتدا یک مجموعه انتخاب کن.</p>
        </div>
        ) : (
        <>
          {editingFlashcardId === null && (
            <FlashcardForm
                key="new"
                onSubmit={onSubmit}
            />
            )}

          <h2>فلش‌کارت‌های مجموعه</h2>

          {selectedFlashcards.length === 0 ? (
            <div className="empty-state">
                <h3>هنوز فلش‌کارتی نداری!</h3>
                <p>از فرم بالا اولین فلش‌کارت این مجموعه رو ایجاد کن.</p>
            </div>
            ) : (
            <FlashcardList
                flashcards={selectedFlashcards}
                onEdit={(id) => {
                    onEdit(id);
                    setIsEditModalOpen(true);
                }}
                onDelete={(id) => {
                    setDeletingFlashcardId(id);
                }}
            />
            )}
        </>
      )}
      {isEditModalOpen && editingFlashcard && (
        <div
            className="modal-backdrop"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                setIsEditModalOpen(false);
                onCancelEdit();
                }
            }}
        >
            <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-flashcard-title"
            >
            <h3 id="edit-flashcard-title">ویرایش فلش‌کارت</h3>

            <FlashcardForm
                key={`edit-${editingFlashcard.id}`}
                initialQuestion={editingFlashcard.question}
                initialAnswer={editingFlashcard.answer}
                initialMode={editingFlashcard.clozeGroupId ? "cloze" : "normal"}
                initialClozeText={initialClozeText}
                submitLabel="ذخیره تغییرات"
                onSubmit={(data) => {
                const success = onSubmit(data);

                if (success) {
                    setIsEditModalOpen(false);
                }

                return success;
                }}
            />

            <button
                type="button"
                onClick={() => {
                setIsEditModalOpen(false);
                onCancelEdit();
                }}
            >
                انصراف
            </button>
            </div>
        </div>
        )}
        {deletingFlashcard && (
        <div
            className="modal-backdrop"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                setDeletingFlashcardId(null);
                }
            }}
        >
            <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-flashcard-title"
            >
            <h3 id="delete-flashcard-title">حذف فلش‌کارت</h3>

            <p>
                آیا مطمئنی که می‌خواهی این فلش‌کارت رو حذف کنی؟
            </p>

            <p>
                سؤال: {deletingFlashcard.question}
            </p>

            <div className="modal-actions">
                <button
                type="button"
                onClick={() => setDeletingFlashcardId(null)}
                >
                انصراف
                </button>

                <button
                type="button"
                className="danger-button"
                onClick={() => {
                    onDelete(deletingFlashcard.id);
                    setDeletingFlashcardId(null);
                }}
                >
                بله، حذف شود
                </button>
            </div>
            </div>
        </div>
        )}
    </main>
  );
}

export default FlashcardsPage;
