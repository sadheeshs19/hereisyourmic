import { RedHatDisplay_700Bold, RedHatDisplay_800ExtraBold } from '@expo-google-fonts/red-hat-display';
import { RedHatText_400Regular, RedHatText_500Medium, RedHatText_600SemiBold } from '@expo-google-fonts/red-hat-text';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProProvider } from '@/lib/pro';
import { StoreProvider, useStore } from '@/lib/store';
import { C } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready } = useStore();
  const [fonts] = useFonts({
    RedHatDisplay_700Bold,
    RedHatDisplay_800ExtraBold,
    RedHatText_400Regular,
    RedHatText_500Medium,
    RedHatText_600SemiBold,
  });
  useEffect(() => {
    if (ready && fonts) SplashScreen.hideAsync().catch(() => {});
  }, [ready, fonts]);
  if (!ready || !fonts) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper }, animation: 'slide_from_right' }}>
      <Stack.Screen name="paywall" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="remind/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ProProvider>
          <StatusBar style="dark" />
          <Gate />
        </ProProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
