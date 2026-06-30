import { readFile } from "node:fs/promises";
import type { PdfPageText } from "./types.js";

function normalizePageText(lines: string[]): string {
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

export async function extractPdfTextByPage(filePath: string): Promise<PdfPageText[]> {
  const fileBytes = await readFile(filePath);
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const document = await pdfjs.getDocument({ data: new Uint8Array(fileBytes) }).promise;

  const pages: PdfPageText[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const items = textContent.items as Array<{ str: string; hasEOL?: boolean }>;
    const lines: string[] = [];
    let currentLine = "";

    for (const item of items) {
      currentLine = `${currentLine}${currentLine ? " " : ""}${item.str}`.trim();
      if (item.hasEOL) {
        lines.push(currentLine);
        currentLine = "";
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    pages.push({
      pageNumber,
      text: normalizePageText(lines)
    });
  }

  return pages;
}
