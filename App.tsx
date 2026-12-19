import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PurchaseProvider, usePurchases } from './src/purchases';
import { Journeys } from './src/screens/Journeys';
import { Library } from './src/screens/Library';
import { Credits, Me } from './src/screens/Me';
import { Onboarding } from './src/screens/Onboarding';
import { Passages } from './src/screens/Passages';
import { Paywall } from './src/screens/Paywall';
import { Plan } from './src/screens/Plan';
import { Reader } from './src/screens/Reader';
import { Today } from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { FONTS } from './src/theme';
import { ThemeProvider, tap, useTheme } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type TabId = 'today' | 'read' | 'journeys' | 'me';
const TABS: [TabId, string, string][] = [
  ['today', 'Today', '\u263E'],
  ['read', 'Read', '\u2630'],
  ['journeys', 'Journeys', '\u2740'],
  ['me', 'You', '\u25CB'],
];

type Route =
  | { name: 'reader'; s: number; a?: number }
  | { name: 'journey'; id: string }
  | { name: 'feeling'; id: string }
  | { name: 'plan' }
  | { name: 'credits' };

function Shell() {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { ready, s, update } = useStore();
  const { isPremium } = usePurchases();
  const [tab, setTab] = useState<TabId>('today');
  const [stack, setStack] = useState<Route[]>([]);
  const [paywall, setPaywall] = useState<{ open: boolean; reason?: string }>({ open: false });

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  const push = useCallback((r: Route) => setStack((st) => [...st, r]), []);
  const pop = useCallback(() => setStack((st) => st.slice(0, -1)), []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length) {
        pop();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, pop]);

  const openPaywall = useCallback(
    (reason?: string) => {
      if (!isPremium) setPaywall({ open: true, reason });
    },
    [isPremium],
  );
  const openReader = useCallback((sn: number, a?: number) => push({ name: 'reader', s: sn, a }), [push]);

  if (!ready) return null;

  if (!s.onboarded) {
    return (
      <>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Onboarding
          onDone={() => {
            update({ onboarded: true });
            if (!isPremium) setPaywall({ open: true });
          }}
        />
        <Modal visible={paywall.open} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPaywall({ open: false })}>
          <ThemeProvider>
            <Paywall reason={paywall.reason} onClose={() => setPaywall({ open: false })} />
          </ThemeProvider>
        </Modal>
      </>
    );
  }

  const top = stack[stack.length - 1];
  let overlay: React.ReactNode = null;
  if (top?.name === 'reader') overlay = <Reader key={`${top.s}:${top.a ?? 1}`} s={top.s} startAyah={top.a} onBack={pop} openPaywall={openPaywall} />;
  else if (top?.name === 'journey') overlay = <Passages kind="journey" id={top.id} onBack={pop} openPaywall={openPaywall} openReader={openReader} />;
  else if (top?.name === 'feeling') overlay = <Passages kind="feeling" id={top.id} onBack={pop} openPaywall={openPaywall} openReader={openReader} />;
  else if (top?.name === 'plan') overlay = <Plan onBack={pop} />;
  else if (top?.name === 'credits') overlay = <Credits onBack={pop} />;

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1, display: overlay ? 'none' : 'flex' }}>
        <View style={{ flex: 1 }}>
          {tab === 'today' ? (
            <Today go={{ reader: openReader, feeling: (id) => push({ name: 'feeling', id }), plan: () => push({ name: 'plan' }) }} openPaywall={openPaywall} />
          ) : null}
          {tab === 'read' ? <Library openReader={openReader} /> : null}
          {tab === 'journeys' ? (
            <Journeys openJourney={(id) => push({ name: 'journey', id })} openFeeling={(id) => push({ name: 'feeling', id })} openPaywall={openPaywall} />
          ) : null}
          {tab === 'me' ? <Me openPaywall={openPaywall} openCredits={() => push({ name: 'credits' })} /> : null}
        </View>
        <View style={[styles.tabs, { paddingBottom: inset.bottom + 6, borderColor: t.line, backgroundColor: t.paper }]}>
          {TABS.map(([id, name, glyph]) => {
            const on = tab === id;
            return (
              <Pressable key={id} onPress={() => (tap(), setTab(id))} style={styles.tab}>
                <Text style={{ fontSize: 19, color: on ? t.accent : t.faint }}>{glyph}</Text>
                <Text style={{ fontFamily: on ? FONTS.bold : FONTS.medium, fontSize: 11, color: on ? t.ink : t.faint, marginTop: 2 }}>{name}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {overlay ? <View style={StyleSheet.absoluteFill}>{overlay}</View> : null}
      <Modal visible={paywall.open} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPaywall({ open: false })}>
        <ThemeProvider>
          <Paywall reason={paywall.reason} onClose={() => setPaywall({ open: false })} />
        </ThemeProvider>
      </Modal>
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({
    AmiriQuran_400Regular,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_500Medium_Italic,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <PurchaseProvider>
          <ThemeProvider>
            <Shell />
          </ThemeProvider>
        </PurchaseProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center' },
});
