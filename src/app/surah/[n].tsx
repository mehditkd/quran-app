import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { getSurah, versesOfSurah } from '../../core/quran';
import { useT } from '../../i18n';

// Verse-by-verse reader. The mushaf page mode and audio are in the backlog.
export default function SurahReader() {
  const t = useT();
  const { n } = useLocalSearchParams<{ n: string }>();
  const surah = getSurah(Number(n));
  return (
    <>
      <Stack.Screen options={{ title: t('reader.title', { number: surah.number, name: surah.nameEn }) }} />
      <FlatList
        data={versesOfSurah(surah.number)}
        keyExtractor={(v) => String(v.id)}
        ListHeaderComponent={<Text style={styles.title}>{surah.nameAr}</Text>}
        renderItem={({ item }) => (
          <View style={styles.verse}>
            <Text style={styles.text}>{item.text}</Text>
            <Text style={styles.ref}>
              {t('reader.verseRef', { surah: item.surah, ayah: item.ayah, page: item.page, juz: item.juz })}
            </Text>
          </View>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: 'UthmanicHafs', fontSize: 34, textAlign: 'center', paddingVertical: 18 },
  verse: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e5e5e5' },
  text: { fontFamily: 'UthmanicHafs', fontSize: 26, lineHeight: 52, textAlign: 'right', writingDirection: 'rtl' },
  ref: { fontSize: 11, color: '#999', marginTop: 6 },
});
