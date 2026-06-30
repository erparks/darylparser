type FilePickerProps = {
  selectedFilePaths: string[];
  loading: boolean;
  onPickFiles: () => Promise<void>;
  onParse: () => Promise<void>;
};

export function FilePicker({ selectedFilePaths, loading, onPickFiles, onParse }: FilePickerProps) {
  return (
    <section className="panel">
      <h2>Select PDFs</h2>
      <p className="helper-text">Choose multiple local financial statement PDFs in your known format.</p>

      <div className="button-row">
        <button type="button" onClick={() => void onPickFiles()} disabled={loading}>
          {loading ? "Working..." : "Select PDFs"}
        </button>
        <button type="button" onClick={() => void onParse()} disabled={loading || selectedFilePaths.length === 0}>
          Parse and Compare
        </button>
      </div>

      <p className="file-path">
        <strong>Selected:</strong> {selectedFilePaths.length} file(s)
      </p>
      {selectedFilePaths.length > 0 ? (
        <ul className="file-list">
          {selectedFilePaths.map((filePath) => (
            <li key={filePath}>{filePath}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
