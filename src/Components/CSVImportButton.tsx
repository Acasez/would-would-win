type CSVImportButtonProps<T> = {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  importLabel: string;
  parseCSV: (content: string) => T[];
  onImport: (records: T[]) => void;
};

export default function CSVImportButton<T>({
  fileInputRef,
  importLabel,
  parseCSV,
  onImport,
}: CSVImportButtonProps<T>) {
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

      try {
        const records = parseCSV(content);
        if (records.length === 0) {
          alert("No valid records found in CSV!");
          input.value = "";
          return;
        }

        onImport(records);
      } catch (error) {
        alert(
          error instanceof Error ? error.message : "Could not parse the CSV file.",
        );
      }

      input.value = "";
    };
    reader.onerror = () => {
      alert("Could not read the selected CSV file.");
      input.value = "";
    };

    reader.readAsText(file);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileImport}
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="p-2 bg-button-add text-white cursor-pointer rounded-lg"
      >
        {importLabel}
      </button>
    </>
  );
}
