import { Fraunces_400Regular_Italic, Fraunces_600SemiBold, Fraunces_800ExtraBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PurchaseProvider, usePurchases } from './src/purchases';
import { Learn } from './src/screens/Learn';
import { Library } from './src/screens/Library';
import { Onboarding } from './src/screens/Onboarding';
import { Paywall } from './src/screens/Paywall';
import { Practice } from './src/screens/Practice';
import { Settings } from './src/screens/Settings';
import { StoreProvider, useStore } from './src/store';
import { FONTS } from './src/theme';
import { ThemeProvider, tap, useTheme } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type TabId = 'learn' | 'practice' | 'library' | 'settings';
const TABS: [TabId, string, string][] = [
  ['learn', 'Learn', '\u2766'],
  ['practice', 'Practice', '\u25CE'],
  ['library', 'Library', '\u2261'],
  ['settings', 'Settings', '\u2699'],
];

function Shell() {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { ready, s, update } = useStore();
  const { isPremium } = usePurchases();
  const [tab, setTab] = useState<TabId>('learn');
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
            if (!isPremium) setPaywall({ open: true });
          }}
        />
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1 }}>
        {tab === 'learn' ? <Learn openPaywall={openPaywall} /> : null}
        {tab === 'practice' ? <Practice openPaywall={openPaywall} /> : null}
        {tab === 'library' ? <Library openPaywall={openPaywall} /> : null}
        {tab === 'settings' ? <Settings openPaywall={openPaywall} /> : null}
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
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
    Fraunces_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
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
