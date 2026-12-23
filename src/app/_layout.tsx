import { ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_600SemiBold, ReadexPro_700Bold } from '@expo-google-fonts/readex-pro';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProProvider } from '../lib/pro';
import { StoreProvider, useStore } from '../lib/store';
import { useC } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const C = useC();
  const { ready } = useStore();
  const [fonts, fontError] = useFonts({ ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_600SemiBold, ReadexPro_700Bold });
  const done = ready && (fonts || !!fontError);
  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => {});
  }, [done]);
  if (!done) return <View style={{ flex: 1, backgroundColor: '#761631' }} />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="session" options={{ gestureEnabled: false, animation: 'slide_from_bottom' }} />
      <Stack.Screen name="result" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="paywall" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
export default function Root() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ProProvider>
          <Gate />
        </ProProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
