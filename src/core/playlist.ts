// Builds the play queue for listening and hifz loops: any verse range X -> Y,
// each verse repeated V times, the whole range repeated R times.
import type { Verse } from './quran';

export type Reciter = {
  id: string;
  name: string;
  // everyayah.com folder; files are SSSAAA.mp3 (surah and ayah, 3 digits each)
  everyayahFolder: string;
};

// Starting set. Check each URL works before adding a reciter.
export const RECITERS: Reciter[] = [
  { id: 'husary', name: 'Mahmoud Khalil Al-Husary', everyayahFolder: 'Husary_128kbps' },
  { id: 'minshawi-murattal', name: 'Mohamed Siddiq Al-Minshawi', everyayahFolder: 'Minshawy_Murattal_128kbps' },
  { id: 'alafasy', name: 'Mishary Rashid Alafasy', everyayahFolder: 'Alafasy_128kbps' },
  { id: 'abdulbasit-murattal', name: 'Abdul Basit (murattal)', everyayahFolder: 'Abdul_Basit_Murattal_192kbps' },
];

const pad3 = (n: number) => String(n).padStart(3, '0');

export function verseAudioUrl(r: Reciter, v: Pick<Verse, 'surah' | 'ayah'>): string {
  return `https://everyayah.com/data/${r.everyayahFolder}/${pad3(v.surah)}${pad3(v.ayah)}.mp3`;
}

export type LoopOptions = { verseRepeat: number; rangeRepeat: number };

export type QueueItem = { verseId: number; url: string };

export function buildQueue(range: readonly Verse[], r: Reciter, opts: LoopOptions): QueueItem[] {
  const vr = Math.max(1, Math.floor(opts.verseRepeat));
  const rr = Math.max(1, Math.floor(opts.rangeRepeat));
  const queue: QueueItem[] = [];
  for (let k = 0; k < rr; k++)
    for (const v of range)
      for (let i = 0; i < vr; i++) queue.push({ verseId: v.id, url: verseAudioUrl(r, v) });
  return queue;
}
