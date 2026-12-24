import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { EBGaramond_400Regular, EBGaramond_400Regular_Italic } from '@expo-google-fonts/eb-garamond';
import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold } from '@expo-google-fonts/figtree';
import { Marcellus_400Regular } from '@expo-google-fonts/marcellus';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './src/art';
import { PurchaseProvider, usePurchases } from './src/purchases';
import { Duas } from './src/screens/Duas';
import { Gentle } from './src/screens/Gentle';
import { Journal } from './src/screens/Journal';
import { Journeys } from './src/screens/Journeys';
import { Library } from './src/screens/Library';
import { Credits, Me } from './src/screens/Me';
import { Onboarding } from './src/screens/Onboarding';
import { Passages } from './src/screens/Passages';
import { Paywall } from './src/screens/Paywall';
import { Plan } from './src/screens/Plan';
import { Reader } from './src/screens/Reader';
import { Ritual } from './src/screens/Ritual';
import { Today } from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { FONTS } from './src/theme';
import { ThemeProvider, tap, useTheme } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type TabId = 'today' | 'read' | 'explore' | 'journal' | 'me';
const TABS: [TabId, string, IconName][] = [
  ['today', 'Today', 'today'],
  ['read', 'Read', 'read'],
  ['explore', 'Explore', 'explore'],
  ['journal', 'Journal', 'journal'],
  ['me', 'You', 'you'],
];

type Route =
  | { name: 'reader'; s: number; a?: number }
  | { name: 'journey'; id: string }
  | { name: 'feeling'; id: string }
  | { name: 'duas'; id: string }
  | { name: 'ritual'; part: 'm' | 'e' }
  | { name: 'gentle' }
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
  else if (top?.name === 'duas') overlay = <Duas id={top.id} onBack={pop} openPaywall={openPaywall} openReader={openReader} />;
  else if (top?.name === 'ritual') overlay = <Ritual part={top.part} onBack={pop} openPaywall={openPaywall} />;
  else if (top?.name === 'gentle') overlay = <Gentle onBack={pop} openPaywall={openPaywall} openDuas={(id) => push({ name: 'duas', id })} />;
  else if (top?.name === 'plan') overlay = <Plan onBack={pop} />;
  else if (top?.name === 'credits') overlay = <Credits onBack={pop} />;

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark || paywall.open || top?.name === 'ritual' || (!overlay && tab === 'today') ? 'light' : 'dark'} />
      <View style={{ flex: 1, display: overlay ? 'none' : 'flex' }}>
        <View style={{ flex: 1 }}>
          {tab === 'today' ? (
            <Today
              go={{
                reader: openReader,
                feeling: (id) => push({ name: 'feeling', id }),
                plan: () => push({ name: 'plan' }),
                ritual: (part) => push({ name: 'ritual', part }),
                duas: (id) => push({ name: 'duas', id }),
                gentle: () => push({ name: 'gentle' }),
              }}
              openPaywall={openPaywall}
            />
          ) : null}
          {tab === 'read' ? <Library openReader={openReader} /> : null}
          {tab === 'journal' ? <Journal openPaywall={openPaywall} /> : null}
          {tab === 'explore' ? (
            <Journeys openJourney={(id) => push({ name: 'journey', id })} openFeeling={(id) => push({ name: 'feeling', id })} openDuas={(id) => push({ name: 'duas', id })} openPaywall={openPaywall} />
          ) : null}
          {tab === 'me' ? <Me openPaywall={openPaywall} openCredits={() => push({ name: 'credits' })} openGentle={() => push({ name: 'gentle' })} /> : null}
        </View>
        <View style={[styles.tabs, { paddingBottom: inset.bottom + 6, borderColor: t.line, backgroundColor: t.paper }]}>
          {TABS.map(([id, name, icon]) => {
            const on = tab === id;
            return (
              <Pressable key={id} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: on }} onPress={() => (tap(), setTab(id))} style={styles.tab}>
                <Icon name={icon} size={24} color={on ? t.accent : t.faint} filled={on} />
                <Text style={{ fontFamily: on ? FONTS.bold : FONTS.medium, fontSize: 12, color: on ? t.ink : t.faint, marginTop: 3 }}>{name}</Text>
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
    Marcellus_400Regular,
    EBGaramond_400Regular,
    EBGaramond_400Regular_Italic,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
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
