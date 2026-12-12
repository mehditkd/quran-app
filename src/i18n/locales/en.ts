import type { Message } from '../../core/i18n';
import type { MessageKey } from './fr';

const en: Record<MessageKey, Message> = {
  'app.title': 'The Quran',
  'common.loading': 'Loading…',
  'surahList.meta': { one: '{count} verse · page {page}', other: '{count} verses · page {page}' },
  'surahList.a11yRow': 'Surah {number}, {name}',
  'reader.title': '{number}. {name}',
  'reader.verseRef': '{surah}:{ayah} · page {page} · juz {juz}',
};

export default en;
