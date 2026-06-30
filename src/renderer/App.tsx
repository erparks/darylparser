import { useMemo, useState } from "react";
import type { MetricDelta, ParseFinancialHighlightsResult } from "../parser/types";
import { calculateDeltas } from "../parser/calculateDeltas";
import { FilePicker } from "./components/FilePicker";
import { DeltasPanel } from "./components/DeltasPanel";
import { HighlightsPanel } from "./components/HighlightsPanel";

export function App() {
  const [selectedFilePaths, setSelectedFilePaths] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ParseFinancialHighlightsResult[]>([]);
  const [deltas, setDeltas] = useState<MetricDelta[]>([]);
  const [error, setError] = useState<string | null>(null);

  const hasElectronApi = useMemo(() => Boolean(window.electronAPI), []);

  async function handlePickFiles() {
    if (!hasElectronApi) {
      setError("Electron API unavailable. Start the app using the Electron runtime.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const filePaths = await window.electronAPI.openPdfs();
      if (filePaths.length > 0) {
        setSelectedFilePaths(filePaths);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the file picker.");
    } finally {
      setLoading(false);
    }
  }

  async function handleParse() {
    if (selectedFilePaths.length === 0) {
      setError("Please select at least one PDF first.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const parsed = await window.electronAPI.parsePdfs(selectedFilePaths);
      setResults(parsed);
      setDeltas(calculateDeltas(parsed));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Parsing failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <header>
        <h1>Local PDF Financial Highlighter</h1>
        <p className="helper-text">
          Select one or more PDFs from your machine, parse core financial fields, and compare deltas across files.
        </p>
      </header>

      <FilePicker selectedFilePaths={selectedFilePaths} loading={loading} onPickFiles={handlePickFiles} onParse={handleParse} />

      {error ? (
        <section className="panel">
          <p className="warning">{error}</p>
        </section>
      ) : null}

      <DeltasPanel deltas={deltas} />
      <HighlightsPanel result={results[0] ?? null} title="Highlights (Base File)" />
      <HighlightsPanel result={results[results.length - 1] ?? null} title="Highlights (Compare File)" />
    </main>
  );
}
