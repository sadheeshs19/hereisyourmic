import { InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PurchaseProvider, usePurchases } from './src/purchases';
import { Learn } from './src/screens/Learn';
import { Log } from './src/screens/Log';
import { Me } from './src/screens/Me';
import { Onboarding } from './src/screens/Onboarding';
import { Paywall } from './src/screens/Paywall';
import { Today } from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { FONTS } from './src/theme';
import { ThemeProvider, tap, useTheme } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type TabId = 'today' | 'log' | 'learn' | 'me';
const TABS: [TabId, string, string][] = [
  ['today', 'Today', '\u2600'],
  ['log', 'Check-in', '\u2661'],
  ['learn', 'Learn', '\u2261'],
  ['me', 'You', '\u25CB'],
];

function Shell() {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { ready, s, update } = useStore();
  const { isPremium } = usePurchases();
  const [tab, setTab] = useState<TabId>('today');
  const [paywall, setPaywall] = useState<{ open: boolean; reason?: string }>({ open: false });

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  const openPaywall = useCallback(
    (reason?: string) => {
      if (!isPremium) setPaywall({ open: true, reason });
    },
    [isPremium],
  );

  if (!ready) return null;

  if (!s.onboarded) {
    return (
      <>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Onboarding
          onDone={() => {
            update({ onboarded: true });
            // Plans are shown once after setup, also to someone who already has Plus (they can just close it).
            setPaywall({ open: true });
          }}
        />
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1 }}>
        {tab === 'today' ? <Today openPaywall={openPaywall} goLog={() => setTab('log')} /> : null}
        {tab === 'log' ? <Log openPaywall={openPaywall} /> : null}
        {tab === 'learn' ? <Learn openPaywall={openPaywall} /> : null}
        {tab === 'me' ? <Me openPaywall={openPaywall} openPlans={() => setPaywall({ open: true })} /> : null}
      </View>
      <View style={[styles.tabs, { paddingBottom: inset.bottom + 6, borderColor: t.line, backgroundColor: t.paper }]}>
        {TABS.map(([id, name, glyph]) => {
          const on = tab === id;
          return (
            <Pressable
              key={id}
              onPress={() => {
                tap();
                setTab(id);
              }}
              style={styles.tab}
            >
              <Text style={{ fontSize: 20, color: on ? t.accent : t.faint }}>{glyph}</Text>
              <Text style={{ fontFamily: on ? FONTS.bold : FONTS.medium, fontSize: 11, color: on ? t.ink : t.faint, marginTop: 2 }}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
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
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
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
