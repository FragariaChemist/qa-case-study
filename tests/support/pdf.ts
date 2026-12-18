import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/**
 * Read the text of a PDF as a list of lines, top to bottom, for example
 * ["Order Receipt", ..., "Item total $15.99", ...].
 *
 * Uses pdfjs-dist, the PDF reader built into Firefox.
 */
export async function pdfLines(path: string): Promise<string[]> {
  const data = new Uint8Array(await readFile(path));
  const pdf = await getDocument({ data, verbosity: 0 }).promise; // verbosity 0: no font warnings
  const lines: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    // A PDF doesn't store lines, only pieces of text, each at a position on
    // the page. Pieces at the same height belong to the same line, so group
    // them by height.
    const piecesByHeight = new Map<number, string[]>();
    for (const item of content.items) {
      if (!('str' in item)) continue; // not a piece of text
      const text = item.str.trim();
      if (text === '') continue;
      const height = Math.round(item.transform[5]); // transform[5] is the piece's height on the page
      if (!piecesByHeight.has(height)) piecesByHeight.set(height, []);
      piecesByHeight.get(height)!.push(text);
    }

    // Heights count up from the bottom of the page, so highest first reads
    // the page top to bottom.
    const heights = [...piecesByHeight.keys()].sort((a, b) => b - a);
    for (const height of heights) {
      lines.push(piecesByHeight.get(height)!.join(' '));
    }
  }
  return lines;
}
