import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { surahs } from '../core/quran';
import { useT } from '../i18n';

export default function SurahList() {
  const t = useT();
  return (
    <FlatList
      data={surahs}
      keyExtractor={(s) => String(s.number)}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/surah/[n]', params: { n: String(item.number) } }} asChild>
          <Pressable
            style={styles.row}
            accessibilityRole="button"
            accessibilityLabel={t('surahList.a11yRow', { number: item.number, name: item.nameEn })}
          >
            <Text style={styles.num}>{item.number}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.en}>{item.nameEn}</Text>
              <Text style={styles.meta}>
                {t('surahList.meta', { count: item.ayahCount, page: item.startPage })}
              </Text>
            </View>
            <Text style={styles.ar}>{item.nameAr}</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#ddd' },
  num: { width: 32, textAlign: 'center', color: '#8a7a4f', fontWeight: '600' },
  en: { fontSize: 16, fontWeight: '500' },
  meta: { fontSize: 12, color: '#777', marginTop: 2 },
  ar: { fontFamily: 'UthmanicHafs', fontSize: 22 },
});
