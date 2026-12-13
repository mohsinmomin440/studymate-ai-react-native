import { Overpass_400Regular } from '@expo-google-fonts/overpass/400Regular';
import { Overpass_600SemiBold } from '@expo-google-fonts/overpass/600SemiBold';
import { Overpass_800ExtraBold } from '@expo-google-fonts/overpass/800ExtraBold';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import LockScreen from '@/components/account/LockScreen';
import StartScreen from '@/components/metro/StartScreen';
import Reminders from '@/components/reminders/Reminders';
import { FocusProvider } from '@/context/focus';
import { SessionProvider, useSession } from '@/context/session';
import { SettingsProvider, useSettings, useTheme } from '@/context/settings';
import { StartContext } from '@/context/start';

// Keep the splash screen until the fonts, the saved login and the settings are ready.
SplashScreen.preventAutoHideAsync();

// staleTime: data younger than a minute is not loaded again when a screen opens. A save always loads it again.
// gcTime: lists stay in memory for a day, so the copy on the phone stays complete.
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60 * 1000, gcTime: 24 * 60 * 60 * 1000 } },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <SessionProvider>
          <FocusProvider>
            <Screens />
          </FocusProvider>
        </SessionProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}

function Screens() {
  const { colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Overpass_400Regular,
    Overpass_600SemiBold,
    Overpass_800ExtraBold,
  });
  const { session, loading, resetting } = useSession();
  const { loaded } = useSettings();
  const [starting, setStarting] = useState(true); // the start animation is still on
  const ready = (fontsLoaded || fontError) && !loading && loaded;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <StartContext value={!starting}>
      {/* Every screen is dark on top, so the clock and battery are white. */}
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}
      >
        <Stack.Screen name="index" options={{ animation: 'none' }} />

        {/* Only before login. After login these screens close and Home opens. */}
        <Stack.Protected
          guard={!session}
          redirectTo={resetting ? '(account)/change-password' : '(tabs)'}
        >
          <Stack.Screen name="(auth)/login" options={{ animation: 'none' }} />
          <Stack.Screen name="(auth)/email-code" />
        </Stack.Protected>

        {/* Only after login. After logout the login screen opens. */}
        <Stack.Protected guard={!!session} redirectTo="(auth)/login">
          <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
          <Stack.Screen name="(account)/edit-profile" />
          <Stack.Screen name="(account)/change-password" />
          <Stack.Screen name="(account)/save-account" />
          <Stack.Screen name="(study)/subject/[id]" />
          <Stack.Screen name="(study)/note/[id]" />
          <Stack.Screen name="(study)/edit-note" />
          <Stack.Screen name="(study)/deck/[id]" />
          <Stack.Screen name="(study)/revise" />
          <Stack.Screen name="(study)/search" />
          <Stack.Screen name="(study)/focus" />
          <Stack.Screen name="(study)/exams" />
          <Stack.Screen name="(study)/planner" />
          <Stack.Screen name="(study)/stats" />
        </Stack.Protected>
      </Stack>
      {session && <Reminders />}
      <LockScreen />
      {starting && <StartScreen onDone={() => setStarting(false)} />}
    </StartContext>
  );
}
