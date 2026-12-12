#!/usr/bin/env node
// Extracts the numeric division data (juz, hizb quarters, sajda positions) from a
// Tanzil-derived quran-data.js. Only [surah, ayah] pairs are kept: no text, no names.
// The file is parsed with regular expressions, never executed.
// Usage: node scripts/extract-tanzil-divisions.mjs <path/to/quran-data.js> <repo> <commit>
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const [file, repo, commit] = process.argv.slice(2);
if (!file || !repo || !commit) throw new Error('usage: extract-tanzil-divisions.mjs <file> <repo> <commit>');
const raw = readFileSync(file);
const src = raw.toString('utf8');

function pairs(name) {
  const m = src.match(new RegExp(`QuranData\\.${name} = \\[([\\s\\S]*?)\\n\\];`));
  if (!m) throw new Error(`Block ${name} not found`);
  return [...m[1].matchAll(/\[(\d+),\s*(\d+)/g)]
    .map((x) => [Number(x[1]), Number(x[2])])
    .filter(([s]) => s >= 1 && s <= 114); // drop the [115, 1] end sentinel
}

const out = {
  source: `https://github.com/${repo}`,
  commit,
  file: 'quran-data.js',
  fileSha256: createHash('sha256').update(raw).digest('hex'),
  license: 'CC BY 4.0 (based on Tanzil.info Quran metadata)',
  juz: pairs('Juz'),
  hizbQuarters: pairs('HizbQaurter'),
  sajdas: pairs('Sajda'),
};
if (out.juz.length !== 30 || out.hizbQuarters.length !== 240 || out.sajdas.length !== 15) {
  throw new Error(`Unexpected counts ${out.juz.length}/${out.hizbQuarters.length}/${out.sajdas.length}`);
}
const json = JSON.stringify(out, null, 1).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]');
writeFileSync('data/metadata/tanzil-divisions.json', json + '\n');
console.log('OK', out.fileSha256);
