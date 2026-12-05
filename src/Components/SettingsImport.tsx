import { useRef } from "react";
import CSVImportButton from "./CSVImportButton";
import type { Setting } from "../types/Settings";
import { parseSettingsCSV } from "../utils/importSettings";

type SettingsImportProps = {
  settings: Setting[];
  onImport: (settings: Setting[]) => void;
};

export default function SettingsImport({
  settings,
  onImport,
}: SettingsImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="py-2 mb-2 flex flex-col items-center gap-2 bg-blue-200">
      <p>{settings.length} settings loaded</p>
      <CSVImportButton
        fileInputRef={fileInputRef}
        importLabel="Import settings CSV"
        parseCSV={parseSettingsCSV}
        onImport={onImport}
      />
      <p className="text-center text-sm">
        CSV columns: ID, Place, Type, Rules, Time, Distance, Equipment,
        TimeLimit
      </p>
    </section>
  );
}
