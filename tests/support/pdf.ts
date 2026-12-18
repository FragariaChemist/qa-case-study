import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/**
 * Read the text of a PDF as lines, top to bottom, with the pieces on each
 * line joined by single spaces: e.g. "Item total $15.99".
 */
export async function pdfLines(path: string): Promise<string[]> {
  const doc = await getDocument({ data: new Uint8Array(await readFile(path)), verbosity: 0 }).promise;
  const lines: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const content = await (await doc.getPage(n)).getTextContent();
    const byY = new Map<number, string[]>();
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5]);
      byY.set(y, [...(byY.get(y) ?? []), item.str.trim()]);
    }
    lines.push(...[...byY.entries()].sort((a, b) => b[0] - a[0]).map(([, parts]) => parts.join(' ')));
  }
  return lines;
}
