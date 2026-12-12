#!/usr/bin/env node
// Builds assets/quran/divisions.json (hizb quarters and sajda positions) for the Madani mushaf.
// Base: Tanzil-derived positions (data/metadata/tanzil-divisions.json).
// Authority: the official KFGQPC data (assets/quran/hafs.json), which wins on any difference:
//  - the rub el hizb mark (U+06DE) printed in the official text marks quarter starts
//    (it is not printed before a surah's first verse);
//  - the sajda mark (U+06E9) printed in the official text gives the sajda verses.
// Note: in two places the official `jozz` field and the printed mark disagree by one verse
// (juz 4: field 3:92, mark 3:93; juz 11: field 9:94, mark 9:93). Quarters follow the printed
// marks; the differences are listed in the output (`juzFieldDifferences`).
// Reads the verse text only to look for these two marks; never writes any text.
// Usage: node scripts/import-divisions.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const RUB = '۞';
const SAJDA = '۩';

const tanzil = JSON.parse(readFileSync('data/metadata/tanzil-divisions.json', 'utf8'));
const hafs = JSON.parse(readFileSync('assets/quran/hafs.json', 'utf8'));
const rows = hafs.verses; // [surah, ayah, page, juz, lineStart, lineEnd, text, plain]

const key = (s, a) => `${s}:${a}`;
const idOf = new Map(rows.map((r, i) => [key(r[0], r[1]), i + 1]));
const id = ([s, a]) => {
  const v = idOf.get(key(s, a));
  if (!v) throw new Error(`Unknown verse ${s}:${a}`);
  return v;
};

const juzStarts = []; // verse ids
rows.forEach((r, i) => {
  if (i === 0 || rows[i - 1][3] !== r[3]) juzStarts.push(i + 1);
});
if (juzStarts.length !== 30) throw new Error('Expected 30 juz in official data');
const rubMarks = rows.flatMap((r, i) => (r[6].includes(RUB) ? [i + 1] : []));
const sajdaMarks = rows.flatMap((r, i) => (r[6].includes(SAJDA) ? [i + 1] : []));

const quarters = tanzil.hizbQuarters.map(id);
const corrections = [];
const fix = (index, to, reason) => {
  if (quarters[index] === to) return;
  corrections.push({ quarter: index + 1, from: rows[quarters[index] - 1].slice(0, 2), to: rows[to - 1].slice(0, 2), reason });
  quarters[index] = to;
};

// 1. Official rub el hizb marks: move the nearest quarter (same surah, at most 2 verses away).
const isQuarter = () => new Set(quarters);
for (const m of rubMarks) {
  if (isQuarter().has(m)) continue;
  const near = quarters
    .map((q, i) => ({ i, d: Math.abs(q - m), same: rows[q - 1][0] === rows[m - 1][0] }))
    .filter((x) => x.same && x.d <= 2)
    .sort((a, b) => a.d - b.d);
  if (near.length !== 1) throw new Error(`Cannot align rub mark at ${rows[m - 1].slice(0, 2).join(':')}`);
  fix(near[0].i, m, 'official rub el hizb mark');
}

// 2. Consistency checks.
for (let i = 1; i < quarters.length; i++) {
  if (quarters[i] <= quarters[i - 1]) throw new Error(`Quarters not ascending at ${i + 1}`);
}
const qs = isQuarter();
for (const m of rubMarks) if (!qs.has(m)) throw new Error('Rub mark missing from quarters');
for (const q of quarters) {
  if (!rubMarks.includes(q) && rows[q - 1][1] !== 1) {
    throw new Error(`Quarter ${rows[q - 1].slice(0, 2).join(':')} has no official mark`);
  }
}
// Every 8th quarter starts a juz: it must match the official juz field within one verse.
const juzFieldDifferences = [];
juzStarts.forEach((v, k) => {
  const q = quarters[k * 8];
  if (Math.abs(q - v) > 1) throw new Error(`Juz ${k + 1} does not match`);
  if (q !== v) juzFieldDifferences.push({ juz: k + 1, field: rows[v - 1].slice(0, 2), mark: rows[q - 1].slice(0, 2) });
});
const sajdas = sajdaMarks;
const tanzilSajdas = tanzil.sajdas.map(id);
if (sajdas.join() !== tanzilSajdas.join()) throw new Error('Sajda positions differ from Tanzil');

writeFileSync(
  'assets/quran/divisions.json',
  JSON.stringify({
    source: 'Tanzil-derived metadata (CC BY 4.0), aligned on KFGQPC Hafs v18 — see docs/DATA-SOURCES.md',
    fields: 'verse ids (1..6236)',
    hizbQuarters: quarters,
    sajdas,
    corrections,
    juzFieldDifferences,
  }) + '\n',
);
console.log(`OK: ${quarters.length} quarters, ${sajdas.length} sajdas`);
for (const d of juzFieldDifferences) console.log(`  juz ${d.juz}: field ${d.field.join(':')}, mark ${d.mark.join(':')}`);
for (const c of corrections) console.log(`  quarter ${c.quarter}: ${c.from.join(':')} -> ${c.to.join(':')} (${c.reason})`);
