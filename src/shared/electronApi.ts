import type { ParseFinancialHighlightsResult } from "../parser/types.js";

export type ElectronApi = {
  openPdfs: () => Promise<string[]>;
  parsePdf: (filePath: string) => Promise<ParseFinancialHighlightsResult>;
  parsePdfs: (filePaths: string[]) => Promise<ParseFinancialHighlightsResult[]>;
};
