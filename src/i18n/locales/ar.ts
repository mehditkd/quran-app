// Arabic UI strings. Interface vocabulary only (never Quranic text).
// To be proofread by a native speaker before release.
import type { Message } from '../../core/i18n';
import type { MessageKey } from './fr';

const ar: Record<MessageKey, Message> = {
  'app.title': 'القرآن الكريم',
  'common.loading': 'جارٍ التحميل…',
  'surahList.meta': {
    zero: '{count} آية · الصفحة {page}',
    one: 'آية واحدة · الصفحة {page}',
    two: 'آيتان · الصفحة {page}',
    few: '{count} آيات · الصفحة {page}',
    many: '{count} آية · الصفحة {page}',
    other: '{count} آية · الصفحة {page}',
  },
  'surahList.a11yRow': 'السورة {number}، {name}',
  'reader.title': '{number}. {name}',
  'reader.verseRef': '{surah}:{ayah} · الصفحة {page} · الجزء {juz}',
};

export default ar;
