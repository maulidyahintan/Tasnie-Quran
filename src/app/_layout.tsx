import Ionicons from '@expo/vector-icons/Ionicons';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onReminderOpened, syncReminders, watchReminders } from '../services/reminders';
import { useHydrated } from '../stores/hydration';
import { fonts, PaletteProvider, useThemePalette } from '../theme';

export { ErrorBoundary } from '../components/ErrorScreen';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const palette = useThemePalette();
  const hydrated = useHydrated();
  const [loaded, error] = useFonts({
    [fonts.arabic]: AmiriQuran_400Regular,
    [fonts.regular]: PlusJakartaSans_400Regular,
    [fonts.medium]: PlusJakartaSans_500Medium,
    [fonts.semibold]: PlusJakartaSans_600SemiBold,
    [fonts.bold]: PlusJakartaSans_700Bold,
    [fonts.serif]: Lora_600SemiBold,
    [fonts.serifBold]: Lora_700Bold,
    ...Ionicons.font,
  });

  const ready = hydrated && (loaded || error !== null);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palette.paper).catch(() => undefined);
  }, [palette.paper]);

  // Jadwal shalat berubah tiap hari, jadi pengingat diperiksa lagi setiap aplikasi dibuka.
  useEffect(() => {
    if (!ready) return;
    const stopWatching = watchReminders();
    const stopOpening = onReminderOpened((href) => router.push(href));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncReminders();
    });
    return () => {
      stopWatching();
      stopOpening();
      subscription.remove();
    };
  }, [ready]);

  if (!ready) return null;
  return (
    <PaletteProvider palette={palette}>
      <SafeAreaProvider>
        <StatusBar style={palette.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.paper } }} />
      </SafeAreaProvider>
    </PaletteProvider>
  );
}
