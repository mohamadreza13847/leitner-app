
import type { Collection, Flashcard } from "../types";
import CollectionForm from "../features/collections/CollectionForm";
import { useState } from "react";
interface CollectionsPageProps {
  collections: Collection[];
  flashcards: Flashcard[];
  editingCollectionId: string | null;
  collectionError: string | null;
  onClearCollectionError: () => void;
  onSubmit: (name: string) => boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onCancelEdit: () => void;
}

function CollectionsPage({
  collections,
  flashcards,
  editingCollectionId,
  collectionError,
  onClearCollectionError,
  onSubmit,
  onEdit,
  onDelete,
  onCancelEdit,
}: CollectionsPageProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [deletingCollectionId, setDeletingCollectionId] = useState<
    string | null
    >(null);
    const deletingCollection = collections.find(
    (collection) => collection.id === deletingCollectionId
    );
  const editingCollection = collections.find(
    (collection) => collection.id === editingCollectionId
  );

  return (
    <main>
      <h2>ایجاد مجموعه جدید</h2>

      
        <CollectionForm
            key="new"
            onSubmit={onSubmit}
            onNameChange={onClearCollectionError}
        />
        
            {collectionError && (
        <p className="error-message" role="alert">
            {collectionError}
        </p>
        )}
        {isEditModalOpen && editingCollection && (
        <div className="modal-backdrop">
            <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-collection-title"
            >
            <h3 id="edit-collection-title">ویرایش مجموعه</h3>

            <CollectionForm
                key={editingCollection.id}
                initialName={editingCollection.name}
                onSubmit={(name) => {
                const success = onSubmit(name);

                if (success) {
                    setIsEditModalOpen(false);
                }

                return success;
                }}
                onNameChange={onClearCollectionError}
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
        {deletingCollection && (
        <div className="modal-backdrop">
            <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-collection-title"
            >
            <h3 id="delete-collection-title">حذف مجموعه</h3>

            <p>
                آیا مطمئنی که می‌خواهی مجموعه «{deletingCollection.name}» را حذف کنی؟
            </p>

            <div className="modal-actions">
                <button
                type="button"
                onClick={() => setDeletingCollectionId(null)}
                >
                انصراف
                </button>

                <button
                type="button"
                className="danger-button"
                onClick={() => {
                    onDelete(deletingCollection.id);
                    setDeletingCollectionId(null);
                }}
                >
                بله، حذف شود
                </button>
            </div>
            </div>
        </div>
        )}
      <h2>مجموعه‌ها</h2>

      {collections.length === 0 ? (
        <div className="empty-state">
            <h3>هنوز مجموعه‌ای نداری!</h3>
            <p>
            برای شروع یادگیری، اولین مجموعه‌ات رو از فرم بالا ایجاد کن.
            </p>
        </div>
        ) : (
        <ul className="collection-list">
            {collections.map((collection) => {
            const collectionCards = flashcards.filter(
              (card) => card.collectionId === collection.id
            );

            const dueCards = collectionCards.filter(
              (card) => card.nextReviewAt <= Date.now()
            ).length;

            return (
             <li key={collection.id} className="collection-item">
                {collection.name}

                <p>تعداد کل کارت‌ها: {collectionCards.length}</p>
                <p>آماده مرور: {dueCards}</p>

                <button
                  type="button"
                  onClick={() => {
                    onEdit(collection.id);
                    setIsEditModalOpen(true);
                    }}
                >
                  ویرایش
                </button>

                <button
                type="button"
                onClick={() => setDeletingCollectionId(collection.id)}
                >
                حذف
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default CollectionsPage;
