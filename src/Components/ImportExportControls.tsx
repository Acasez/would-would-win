import type { Character } from "../types/Character";
import { parseCSV } from "../utils/importCharacters";

interface ImportExportControlsProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  setCharacters: (value: React.SetStateAction<Character[]>) => void;
  characters: Character[];
}

export default function ImportExportControls({
  fileInputRef,
  setCharacters,
  characters,
}: ImportExportControlsProps) {
  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsedData = parseCSV(content);

      if (parsedData.length === 0) {
        alert("No valid characters found in CSV!");
        return;
      }

      setCharacters((prev) => {
        // Keep characters with match history, drop untouched defaults
        const battledChars = prev.filter((c) => c.wins > 0 || c.losses > 0);

        const existingIds = new Set(battledChars.map((c) => c.id));
        const newCharacters: Character[] = parsedData
          .filter((c) => !existingIds.has(c.id))
          .map((c) => ({ ...c, wins: 0, losses: 0, elo: 1000 }));

        const merged = [...battledChars, ...newCharacters];

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        const droppedCount = prev.length - battledChars.length;
        alert(
          `Imported ${newCharacters.length} character(s).\n` +
            `${droppedCount > 0 ? `Removed ${droppedCount} demo character(s) with no match history.` : ""}`,
        );
        return merged;
      });
    };

    reader.readAsText(file);
  };

  const triggerImport = () => {
    fileInputRef.current?.click();
  };

  const resetData = () => {
    if (confirm("Are you sure? This will delete all battle history!")) {
      localStorage.removeItem("battleCharacters");
      window.location.reload();
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(characters, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "battle_characters.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-row gap-2 justify-center mb-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileImport}
        style={{ display: "none" }}
      />

      <button
        onClick={triggerImport}
        className="p-2 bg-button-add text-white cursor-pointer rounded-lg"
      >
        📥 Import CSV
      </button>

      <button
        onClick={exportData}
        className="p-2 bg-aquamarine text-white cursor-pointer rounded-lg"
      >
        💾 Export Backup
      </button>

      <button
        onClick={resetData}
        className="p-2 bg-remove text-white cursor-pointer rounded-lg"
      >
        🗑️ Reset
      </button>
    </div>
  );
}
