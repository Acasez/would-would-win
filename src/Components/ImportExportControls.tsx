import type { Character } from "../types/Character";
import CSVImportButton from "./CSVImportButton";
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
  return (
    <div className="flex flex-row gap-2 justify-center mb-2">
      <CSVImportButton
        fileInputRef={fileInputRef}
        importLabel={importLabel}
        parseCSV={parseCHaracterCSV}
        onImport={onImport}
      />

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
