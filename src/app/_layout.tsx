import { CutiveMono_400Regular } from '@expo-google-fonts/cutive-mono/400Regular';
import { Gabarito_400Regular } from '@expo-google-fonts/gabarito/400Regular';
import { Gabarito_500Medium } from '@expo-google-fonts/gabarito/500Medium';
import { Gabarito_600SemiBold } from '@expo-google-fonts/gabarito/600SemiBold';
import { Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito/800ExtraBold';
import { Gaegu_700Bold } from '@expo-google-fonts/gaegu/700Bold';
import { Kalam_400Regular } from '@expo-google-fonts/kalam/400Regular';
import { useFonts } from 'expo-font';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '../components/ui';
import { onOpen } from '../lib/notify';
import { PurchaseProvider } from '../lib/purchases';
import { StoreProvider, useStore } from '../lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready, local, openPad } = useStore();
  const t = useTheme();
  const [fonts, err] = useFonts({ CutiveMono_400Regular, Gabarito_400Regular, Gabarito_500Medium, Gabarito_600SemiBold, Gabarito_800ExtraBold, Gaegu_700Bold, Kalam_400Regular });
  const done = ready && (fonts || !!err);
  useEffect(() => { if (done) SplashScreen.hideAsync().catch(() => {}); }, [done]);
  const inside = done && local.onboarded;
  useEffect(() => {
    if (!inside) return;
    return onOpen((url, pad) => { if (pad) openPad(pad); router.push(url as never); });
  }, [inside, openPad]);
  if (!done) return null;
  return (
    <>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.desk } }}>
        <Stack.Screen name="main" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="note" options={{ presentation: 'modal' }} />
        <Stack.Screen name="doodle" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
export default function Root() {
  return <SafeAreaProvider><StoreProvider><PurchaseProvider><Gate /></PurchaseProvider></StoreProvider></SafeAreaProvider>;
}
