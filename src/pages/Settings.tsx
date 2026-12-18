import type { Settings, Collection, Flashcard } from "../types";
import { useRef, useState } from "react";
import { isBackupData } from "../utils/backup";
interface SettingsPageProps {
  settings: Settings;
  collections: Collection[];
  flashcards: Flashcard[];
  onChangeTheme: (theme: "light" | "dark") => void;
  onToggleTestMode: (enabled: boolean) => void;
  onImportData: (data: {
  collections: Collection[];
  flashcards: Flashcard[];
}) => void;
}

function SettingsPage({
  settings,
  collections,
  flashcards,
  onChangeTheme,
  onToggleTestMode,
  onImportData,
}: SettingsPageProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [importMessage, setImportMessage] = useState("");
    const [isImporting, setIsImporting] = useState(false);
    async function handleImport(
        event: React.ChangeEvent<HTMLInputElement>
        ) {
        const input = event.currentTarget;
        const file = input.files?.[0];

        if (!file) {
            return;
        }

        setImportMessage("");

        try {
            setIsImporting(true);
            const content = await file.text();
            const parsed: unknown = JSON.parse(content);

            if (!isBackupData(parsed)) {
            setImportMessage("فایل انتخاب‌شده معتبر نیست.");
            return;
            }
        const collectionIdMap = new Map<string, string>();

        const importedCollections = parsed.collections.map((collection) => {
        const newId = crypto.randomUUID();

        collectionIdMap.set(collection.id, newId);

        return {
            ...collection,
            id: newId,
        };
        });

        const importedFlashcards = parsed.flashcards.map((card) => {
        const newCollectionId = collectionIdMap.get(card.collectionId);

        if (newCollectionId === undefined) {
            throw new Error("مجموعه مرتبط با کارت پیدا نشد.");
        }

        return {
            ...card,
            id: crypto.randomUUID(),
            collectionId: newCollectionId,
        };
        });

        onImportData({
        collections: importedCollections,
        flashcards: importedFlashcards,
        });

        const importedCount =
            importedCollections.length + importedFlashcards.length;

            if (importedCount === 0) {
            setImportMessage("این اطلاعات قبلاً اضافه شده‌اند.");
            } else {
            setImportMessage(
                `${importedCollections.length} مجموعه و ${importedFlashcards.length} فلش‌کارت وارد شدند.`
            );
            }
        } catch {
            setImportMessage("خواندن فایل با خطا مواجه شد یا JSON نامعتبر است.");
        } finally {
            input.value = "";
            setIsImporting(false);
        }
        }
    function handleExport() {
        const backupData = {
            collections,
            flashcards,
        };

        const json = JSON.stringify(backupData, null, 2);

        const blob = new Blob([json], {
            type: "application/json",
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "leitner-backup.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
        }
    return (
        <main>
            <h2>تنظیمات</h2>

            <section className="settings-section">
                <h3>پوسته برنامه</h3>

                <select
                className="settings-select"
                value={settings.theme}
                onChange={(event) => {
                    const value = event.target.value;

                    if (value === "light" || value === "dark") {
                        onChangeTheme(value);
                    }
                    }}
                >
                <option value="light">روشن</option>
                <option value="dark">تاریک</option>
                </select>
            </section>

            <section className="settings-section">
                <h3>حالت آزمایشی</h3>

                <label className="settings-toggle">
                    <span>فعال‌سازی حالت آزمایشی</span>
                    <input
                        type="checkbox"
                        checked={settings.testMode}
                        onChange={(event) => onToggleTestMode(event.target.checked)}
                    />
                    <span className="settings-toggle-slider"></span>
                </label>

                <p>
                {settings.testMode
                    ? "فاصله مرور کارت‌ها بر اساس دقیقه محاسبه می‌شود."
                    : "فاصله مرور کارت‌ها بر اساس روز محاسبه می‌شود."}
                </p>
            </section>
            <section className="settings-section">
                <h3>پشتیبان‌گیری</h3>

                <p>
                    می‌توانید از مجموعه‌ها و فلش‌کارت‌های خود خروجی JSON بگیرید.
                </p>

                <button className="settings-export-button" onClick={handleExport}>
                خروجی گرفتن از اطلاعات
                </button>
                <button
                className="settings-import-button"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                >
                انتخاب فایل برای ورود
                </button>

                <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImport}
                hidden
                />

                <p
                className="settings-import-message"
                role="status"
                aria-live="polite"
                >
                {isImporting ? "در حال خواندن و پردازش فایل..." : importMessage}
                </p>
                </section>
        </main>
    );
}

export default SettingsPage;