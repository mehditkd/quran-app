import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { ActivityIndicator, View } from 'react-native';
import { useT } from '../i18n';

export default function RootLayout() {
  const t = useT();
  const [loaded] = useFonts({
    UthmanicHafs: require('../../assets/fonts/UthmanicHafs18.ttf'),
  });
  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel={t('common.loading')} />
      </View>
    );
  }
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: t('app.title') }} />
      <Stack.Screen name="surah/[n]" options={{ title: '' }} />
    </Stack>
  );
}
