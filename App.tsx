import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './src/icons';
import { PurchaseProvider, usePurchases } from './src/purchases';
import { Learn } from './src/screens/Learn';
import { Log } from './src/screens/Log';
import { Me } from './src/screens/Me';
import { Onboarding } from './src/screens/Onboarding';
import { Paywall } from './src/screens/Paywall';
import { Today } from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { FONTS } from './src/theme';
import { StatusShield, ThemeProvider, tap, useTheme } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type TabId = 'today' | 'log' | 'learn' | 'me';
const TABS: [TabId, string, IconName][] = [
  ['today', 'Today', 'garden'],
  ['log', 'Check-in', 'checkin'],
  ['learn', 'Learn', 'learn'],
  ['me', 'You', 'you'],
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
            // Plans are shown once, right after the plan reveal, and close with one tap.
            // Someone retaking the quiz from the You tab goes straight back to Today.
            const first = s.quizV < 2 && !Object.keys(s.done).length;
            update({ onboarded: true, quizV: 2 });
            setTab('today');
            if (first && !isPremium) setPaywall({ open: true });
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
        {tab !== 'today' ? <StatusShield /> : null}
      </View>
      <View style={[styles.tabs, { paddingBottom: inset.bottom + 6, borderColor: t.line, backgroundColor: t.card }]}>
        {TABS.map(([id, name, icon]) => {
          const on = tab === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap();
                setTab(id);
              }}
              style={styles.tab}
            >
              <Icon name={icon} color={on ? t.accent : t.faint} filled={on} />
              <Text style={{ fontFamily: on ? FONTS.bold : FONTS.medium, fontSize: 12, color: on ? t.ink : t.faint, marginTop: 3 }}>{name}</Text>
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
    YoungSerif_400Regular,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_700Bold,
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
  tab: { flex: 1, alignItems: 'center', minHeight: 48 },
});
