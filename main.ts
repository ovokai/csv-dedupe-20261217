// Entry builder for the make.fun "Fastest CSV Dedupe Sprint in Node"
// competition: writes the judged main.mjs program text to entry.txt.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: a short Node program that deduplicates CSV rows.
// Design notes (from local testing of two variants):
// - One pass over the text with indexOf line scanning beats split('\n')
//   into an array on 200k-row inputs, and string concatenation of kept
//   rows beats push+join when most rows are unique.
// - A Set size check gives one hash lookup per row instead of has+add.
// - Rows are compared as whole lines, so quoted commas need no parsing;
//   CRLF endings ride along untouched and stay consistent.
const entry = String.raw`// Fast CSV dedupe: header printed once unchanged, exact duplicate
// data rows dropped, first occurrence and original order kept.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('/output', { recursive: true });
for (const name of readdirSync('/input')) {
  if (!name.endsWith('.in')) continue;
  const text = readFileSync('/input/' + name, 'utf8');
  const seen = new Set();
  let out = '';
  let pos = 0;
  let header = true;
  while (pos < text.length) {
    let end = text.indexOf('\n', pos);
    if (end === -1) end = text.length;
    const row = text.slice(pos, end); // whole line; no CSV parsing
    pos = end + 1; // a single trailing empty line never becomes a row
    if (header) { out += row + '\n'; header = false; continue; }
    const size = seen.size;
    seen.add(row); // one hash lookup; size grows only on first sight
    if (seen.size > size) out += row + '\n';
  }
  writeFileSync('/output/' + name.slice(0, -3) + '.out', out);
}
`;

// Gate check: the judged text must be 1-1000 characters.
if (entry.length < 1 || entry.length > 1000) {
  throw new Error(`entry length ${entry.length} outside 1..1000`);
}

// Deterministic output: fixed text, no timestamps or randomness.
// The grader sets MAKEFUN_OUTPUT_DIR to a writable mount; the output
// directory itself is only created (recursive), never removed.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, entry, "utf8");
chmodSync(entryPath, 0o644);
console.log(`entry.txt written (${entry.length} chars) to ${outDir}`);
