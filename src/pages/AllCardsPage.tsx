import type { Collection, Flashcard } from "../types";
import { useState } from "react";
import { isCardDue } from "../utils/leitner";
interface AllCardsPageProps {
  flashcards: Flashcard[];
  collections: Collection[];
}

function AllCardsPage({
  flashcards,
  collections,
}: AllCardsPageProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const [reviewFilter, setReviewFilter] = useState<
    "all" | "due" | "not-due"
    >("all");

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredCards = flashcards.filter((card) => {
    const matchesSearch =
        card.question.toLowerCase().includes(normalizedQuery) ||
        card.answer.toLowerCase().includes(normalizedQuery);

    const due = isCardDue(card.nextReviewAt);

    const matchesReviewFilter =
        reviewFilter === "all" ||
        (reviewFilter === "due" && due) ||
        (reviewFilter === "not-due" && !due);

    return matchesSearch && matchesReviewFilter;
    });
  return (
    <main>
      <h2>همه فلش‌کارت‌ها</h2>

      {flashcards.length === 0 ? (
            <div className="empty-state">
                <h3>هنوز هیچ فلش‌کارتی نداری!</h3>
                <p>
                برای مشاهده کارت‌ها، ابتدا از صفحه فلش‌کارت‌ها یک کارت ایجاد کن.
                </p>
            </div>
            ) : (
            <>
            <div className="all-cards-filters">
                <input
                    className="all-cards-search"
                    type="text"
                    placeholder="جست‌وجو در سؤال و پاسخ..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                />

                <select
                    className="all-cards-review-filter"
                    value={reviewFilter}
                    onChange={(event) => {
                    const value = event.target.value;

                    if (
                        value === "all" ||
                        value === "due" ||
                        value === "not-due"
                    ) {
                        setReviewFilter(value);
                    }
                    }}
                >
                <option value="all">همه کارت‌ها</option>
                <option value="due">سررسیدشده</option>
                <option value="not-due">سررسیدنشده</option>
            </select>
            </div>

            {filteredCards.length === 0 ? (
            <div className="empty-state">
                <h3>کارتی پیدا نشد!</h3>
                <p>
                با عبارت جست‌وجو یا فیلتر انتخاب‌شده کارتی وجود ندارد.
                عبارت جست‌وجو را تغییر بده یا فیلتر دیگری انتخاب کن.
                </p>
            </div>
            ) : (
            <ul className="all-cards-list">
                {filteredCards.map((card) => {
                    const collection = collections.find(
                    (item) => item.id === card.collectionId
                    );

                    return (
                    <li key={card.id} className="all-cards-item">
                    <h3 className="all-cards-item-question">{card.question}</h3>

                    <p className="all-cards-item-answer">پاسخ: {card.answer}</p>

                    <p className="all-cards-item-collection">
                    مجموعه: {collection?.name ?? "مجموعه حذف‌شده"}
                    </p>

                    <p className="all-cards-item-box">جعبه: {card.box}</p>

                    <p className="all-cards-item-review">
                    زمان مرور بعدی:{" "}
                    {new Date(card.nextReviewAt).toLocaleString("fa-IR")}
                    </p>
                    </li>
                );
                })}
            </ul>
            )}
        </>
        )}
    </main>
  );
}

export default AllCardsPage;