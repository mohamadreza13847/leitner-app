import { parseClozeText } from "../../utils/cloze";
import { useState } from "react";
import type { FormEvent } from "react";
export type FlashcardFormData =
  | {
      type: "normal";
      question: string;
      answer: string;
    }
  | {
      type: "cloze";
      text: string;
    };
interface FlashcardFormProps {
  onSubmit: (data: FlashcardFormData) => boolean;
  initialQuestion?: string;
  initialAnswer?: string;
  submitLabel?: string;
  initialMode?: "normal" | "cloze";
  initialClozeText?: string;
}

function FlashcardForm({
  onSubmit,
  initialQuestion = "",
  initialAnswer = "",
  submitLabel = "افزودن فلش‌کارت",
  initialMode = "normal",
  initialClozeText = "",
}: FlashcardFormProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState(initialAnswer);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"normal" | "cloze">(initialMode);
  const [clozeText, setClozeText] = useState(initialClozeText);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);

    let data: FlashcardFormData;

    if (mode === "normal") {
    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();

    if (!trimmedQuestion || !trimmedAnswer) {
        setError("سؤال و پاسخ نمی‌توانند خالی باشند.");
        return;
    }

    data = {
        type: "normal",
        question: trimmedQuestion,
        answer: trimmedAnswer,
    };
    } else {
    const trimmedText = clozeText.trim();

    if (!trimmedText) {
        setError("متن جای خالی نمی‌تواند خالی باشد.");
        return;
    }
    if (!parseClozeText(trimmedText)) {
    setError(
        "متن باید حداقل یک جای خالی معتبر با قالب [[پاسخ]] داشته باشد."
    );
    return;
    }

    data = {
        type: "cloze",
        text: trimmedText,
    };
    }

    const isSuccessful = onSubmit(data);

    if (isSuccessful) {
    setQuestion("");
    setAnswer("");
    setClozeText("");
    }
  }

  return (
    <form className="flashcard-form" onSubmit={handleSubmit}>
    {error && (
        <p className="error-message" role="alert">
            {error}
        </p>
    )}
      <div className="form-section">
        <div className="form-section-heading">
            <label htmlFor="flashcard-mode">نوع فلش‌کارت</label>
            <p>نوع کارتی را که می‌خواهی بسازی انتخاب کن.</p>
        </div>

        <select
            id="flashcard-mode"
            value={mode}
            onChange={(event) => {
            const value = event.target.value;

            if (value === "normal" || value === "cloze") {
                setMode(value);
            }

            setError(null);
            }}
        >
            <option value="normal">فلش‌کارت معمولی</option>
            <option value="cloze">جای خالی (Cloze)</option>
        </select>
        </div>
    {mode === "normal" && (
        <div className="form-content">
            <div className="form-section-heading">
            <h3>محتوای فلش‌کارت</h3>
            <p>سؤال و پاسخ موردنظرت رو وارد کن.</p>
            </div>

            <div className="form-field">
            <label htmlFor="flashcard-question">سؤال</label>
            <input
                id="flashcard-question"
                type="text"
                value={question}
                onChange={(event) => {
                setQuestion(event.target.value);
                setError(null);
                }}
                placeholder="مثلاً پایتخت ایران کدام شهر است؟"
            />
            </div>

            <div className="form-field">
            <label htmlFor="flashcard-answer">پاسخ</label>
            <textarea
                id="flashcard-answer"
                value={answer}
                onChange={(event) => {
                setAnswer(event.target.value);
                setError(null);
                }}
                placeholder="پاسخ فلش‌کارت را وارد کن..."
            />
            </div>
        </div>
        )}
    {mode === "cloze" && (
        <div className="form-content">
            <div className="form-section-heading">
            <h3>متن جای خالی</h3>
            <p>
                متن را وارد کن و پاسخ هر جای خالی را داخل علامت‌های
                {" [[ ]] "} قرار بده.
            </p>
            </div>

            <div className="form-field">
            <label htmlFor="flashcard-cloze-text">متن فلش‌کارت</label>
            <textarea
                id="flashcard-cloze-text"
                value={clozeText}
                onChange={(event) => {
                setClozeText(event.target.value);
                setError(null);
                }}
                placeholder="مثلاً پایتخت ایران [[تهران]] است."
            />
            </div>
        </div>
        )}

      <button type="submit">{submitLabel}</button>
    </form>
  );
}

export default FlashcardForm;
