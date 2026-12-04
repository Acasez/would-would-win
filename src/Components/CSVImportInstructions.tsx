export default function CSVImportInstructions() {
  return (
    <div className="mt-2 p-3 bg-bg-quartz rounded-lg text-sm">
      <strong>📋 How to Import CSV:</strong>
      <ol className="p-2">
        <li>
          Make a sheet in Google Sheets (or a similar tool) with a list of
          characters.
        </li>
        <li>
          The sheet should have the tabs <code>ID</code>, <code>Name</code>,{" "}
          <code>Source</code> in that order.
        </li>
        <li>Download the sheet as Comma-separated values (.csv) file</li>
        <li>
          Click <strong>📥 Import CSV</strong> button above and select the
          downloaded file
        </li>
        <li>
          New characters are added with ELO 1000; existing IDs keep their stats
        </li>
      </ol>
    </div>
  );
}
