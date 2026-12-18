import type { SessionStatistics } from "../utils/study";
import type { Collection, Flashcard, StudySession } from "../types";
interface StudyPageProps {
  activeSession: StudySession | null;
  currentSessionCard: Flashcard | null;
  completedSession: StudySession | null;
  sessionStatistics: SessionStatistics | null;
  studyMessage: string;
  remainingTime: number | null;
  showTimerWarning: boolean;
  onStartStudy: (mode: "normal" | "timed") => void;
  onStopStudy: () => void;
  onRevealAnswer: () => void;
  onAnswerCurrentCard: (isCorrect: boolean) => void;
  collections: Collection[];
  selectedCollectionId: string;
  onSelectCollection: (id: string) => void;
  flashcards: Flashcard[];
}
function StudyPage({
  activeSession,
  currentSessionCard,
  completedSession,
  sessionStatistics,
  studyMessage,
  remainingTime,
  showTimerWarning,
  onStartStudy,
  onStopStudy,
  onRevealAnswer,
  onAnswerCurrentCard,
  collections,
  selectedCollectionId,
  onSelectCollection,
  flashcards,
}: StudyPageProps) {
    if (collections.length === 0) {
        return (
            <main>
            <h2>جلسه مطالعه</h2>

            <div className="empty-state">
                <h3>هنوز مجموعه‌ای نداری!</h3>
                <p>
                برای شروع مطالعه، ابتدا از صفحه مجموعه‌ها یک مجموعه ایجاد کن.
                </p>
            </div>
            </main>
        );
        }
        const selectedCollectionFlashcards = flashcards.filter(
            (card) => card.collectionId === selectedCollectionId
        );   
    return (
        <main>
            <h2>جلسه مطالعه</h2>
            <h3>انتخاب مجموعه</h3>

            <select
                className="study-collection-select"
                value={selectedCollectionId}
                onChange={(event) => onSelectCollection(event.target.value)}
                disabled={activeSession !== null}
                >
                <option value="">انتخاب مجموعه</option>

                {collections.map((collection) => (
                    <option key={collection.id} value={collection.id}>
                    {collection.name}
                    </option>
                ))}
            </select>

            {selectedCollectionId && selectedCollectionFlashcards.length === 0 && (
            <div className="empty-state">
                <h3>این مجموعه هنوز فلش‌کارتی ندارد!</h3>
                <p>
                    برای شروع مطالعه، ابتدا از صفحه فلش‌کارت‌ها چند کارت به این مجموعه اضافه کن.
                </p>
            </div>
            )}
        <div className="study-start-actions">
            <button
            onClick={() => onStartStudy("normal")}
            disabled={!selectedCollectionId || activeSession !== null}
            >
            شروع مطالعه عادی
            </button>

            <button
            onClick={() => onStartStudy("timed")}
            disabled={!selectedCollectionId || activeSession !== null}
            >
            شروع مطالعه زمان‌دار
            </button>
        </div>
        {studyMessage && (
            <p className="study-message" role="status">
                {studyMessage}
            </p>
            )}

        {activeSession && currentSessionCard && (
            <section className="study-session">
                {activeSession.mode === "timed" && remainingTime !== null && (
                <p className={`study-timer ${showTimerWarning ? "warning" : ""}`}>
                    زمان باقی‌مانده: {remainingTime} ثانیه
                </p>
                )}

                <div className="study-toolbar">
                    <button className="study-stop-button" onClick={onStopStudy}>
                        توقف جلسه مطالعه
                    </button>
                </div>

                <article className="study-card">
                <div
                    className={`study-card-flip ${
                        activeSession.phase === "answer" ? "is-flipped" : ""
                    }`}
                    >
                    <div className="study-card-inner">
                        <section
                        className="study-card-face study-card-front"
                        aria-hidden={activeSession.phase !== "question"}
                        >
                        <h3 className="study-card-title">سؤال</h3>
                        <p className="study-card-text">{currentSessionCard.question}</p>
                        </section>

                        <section
                        className="study-card-face study-card-back"
                        aria-hidden={activeSession.phase !== "answer"}
                        >
                        <h3 className="study-card-title">پاسخ</h3>
                        <p className="study-card-text">{currentSessionCard.answer}</p>
                        </section>
                    </div>
                    </div>

                <div className="study-actions">
                    {activeSession.phase === "question" ? (
                    <button onClick={onRevealAnswer}>
                        نمایش پاسخ
                    </button>
                    ) : (
                    <>
                        <button onClick={() => onAnswerCurrentCard(true)}>
                        بلد بودم
                        </button>

                        <button onClick={() => onAnswerCurrentCard(false)}>
                        بلد نبودم
                        </button>
                    </>
                    )}
                </div>
                </article>

                <section className="study-stats">
                <h3>آمار جلسه</h3>

                <p>تعداد کل کارت‌ها: {activeSession.cardIds.length}</p>

                <p>
                    کارت فعلی: {activeSession.currentCardIndex + 1}
                    {" از "}
                    {activeSession.cardIds.length}
                </p>

                <p>پاسخ‌های درست: {activeSession.correctCount}</p>
                <p>پاسخ‌های غلط: {activeSession.incorrectCount}</p>
                </section>
            </section>
            )}

            {completedSession &&
            sessionStatistics &&
            !activeSession &&
            !studyMessage.includes("متوقف شد") &&
            !studyMessage.includes("مرور بعدی") && (
            <section className="study-completed">
            <h3 className="study-completed-title">
                جلسه مطالعه به پایان رسید!
            </h3>

            <p>تعداد کل کارت‌ها: {sessionStatistics.totalCards}</p>
            <p>پاسخ‌های درست: {sessionStatistics.correctCount}</p>
            <p>پاسخ‌های غلط: {sessionStatistics.incorrectCount}</p>
            <p>درصد موفقیت: {sessionStatistics.successRate.toFixed(1)}٪</p>
            <p>تعداد تغییر جعبه: {sessionStatistics.changedBoxCount}</p>
            <p>تعداد پاسخ‌های زمان‌تمام‌شده: {sessionStatistics.timeoutCount}</p>
            <p>
                مدت جلسه: {Math.floor(sessionStatistics.duration / 1000)} ثانیه
            </p>
            </section>
        )}
        </main>
    );
    }

export default StudyPage;
