import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

// Keep the native splash screen until the Quran font is ready, so the first
// frame already shows the right typeface (no flash of fallback text).
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 300, fade: true });

export default function RootLayout() {
  const [loaded, fontError] = useFonts({
    UthmanicHafs: require('../../assets/fonts/UthmanicHafs18.ttf'),
  });
  useEffect(() => {
    // Hide on error too: the splash must never stay stuck on screen.
    if (loaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, fontError]);
  if (!loaded && !fontError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Le Coran' }} />
      <Stack.Screen name="surah/[n]" options={{ title: '' }} />
    </Stack>
  );
}
