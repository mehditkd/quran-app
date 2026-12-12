import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { ActivityIndicator, View } from 'react-native';

export default function RootLayout() {
  const [loaded] = useFonts({
    UthmanicHafs: require('../../assets/fonts/UthmanicHafs18.ttf'),
  });
  if (!loaded) {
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
