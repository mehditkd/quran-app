// French UI strings (reference catalog: every other locale must define the same keys).
// UI text only — never Quranic text, surah names in Arabic or translations of meaning.
import type { Message } from '../../core/i18n';

const fr = {
  'app.title': 'Le Coran',
  'common.loading': 'Chargement…',
  'surahList.meta': { one: '{count} verset · page {page}', other: '{count} versets · page {page}' },
  'surahList.a11yRow': 'Sourate {number}, {name}',
  'reader.title': '{number}. {name}',
  'reader.verseRef': '{surah}:{ayah} · page {page} · juz {juz}',
} satisfies Record<string, Message>;

export default fr;
export type MessageKey = keyof typeof fr;
