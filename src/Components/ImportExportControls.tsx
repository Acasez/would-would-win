import type { Character } from "../types/Character";
import { parseCHaracterCSV } from "../utils/importCharacters";

export type ImportedCharacter = Omit<Character, "wins" | "losses" | "elo">;

type ImportExportControlsProps = {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onImport: (characters: ImportedCharacter[]) => void;
  importLabel?: string;
  onExport?: () => void;
  onReset?: () => void;
};

export default function ImportExportControls({
  fileInputRef,
  onImport,
  importLabel = "📥 Import CSV",
  onExport,
  onReset,
}: ImportExportControlsProps) {
  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const input = event.currentTarget;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const content = loadEvent.target?.result;
      if (typeof content !== "string") {
        alert("Could not read the selected CSV file.");
        input.value = "";
        return;
      }

      const parsedData = parseCHaracterCSV(content);

      if (parsedData.length === 0) {
        alert("No valid characters found in CSV!");
        input.value = "";
        return;
      }

      onImport(parsedData);
      input.value = "";
    };
    reader.onerror = () => {
      alert("Could not read the selected CSV file.");
      input.value = "";
    };

    reader.readAsText(file);
  };

  const triggerImport = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-row gap-2 justify-center mb-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileImport}
        style={{ display: "none" }}
      />

      <button
        onClick={triggerImport}
        className="p-2 bg-button-add text-white cursor-pointer rounded-lg"
      >
        {importLabel}
      </button>

      {onExport && (
        <button
          onClick={onExport}
          className="p-2 bg-aquamarine text-white cursor-pointer rounded-lg"
        >
          💾 Export Backup
        </button>
      )}

      {onReset && (
        <button
          onClick={onReset}
          className="p-2 bg-remove text-white cursor-pointer rounded-lg"
        >
          🗑️ Reset
        </button>
      )}
    </div>
  );
}
