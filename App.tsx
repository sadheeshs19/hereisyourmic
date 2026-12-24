import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Figtree_400Regular, Figtree_500Medium, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { ReemKufi_500Medium, ReemKufi_600SemiBold } from '@expo-google-fonts/reem-kufi';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Modal, Platform, Pressable, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { gpsPlace } from './src/lib/location';
import { PurchaseProvider, usePurchases } from './src/lib/purchases';
import { syncReminders } from './src/lib/reminders';
import { calcOf, StoreProvider, useStore } from './src/lib/store';
import { distanceKm, nowState } from './src/lib/times';
import type { Sheet } from './src/nav';
import { Daily } from './src/screens/Daily';
import { DhikrScreen } from './src/screens/DhikrScreen';
import { Onboarding } from './src/screens/Onboarding';
import { Paywall } from './src/screens/Paywall';
import { QiblaScreen } from './src/screens/QiblaScreen';
import { Settings } from './src/screens/Settings';
import { SheetView } from './src/screens/Sheets';
import { Today } from './src/screens/Today';
import { FONT, themeFor } from './src/theme';
import { Icon, T, tap, ThemeCtx, type IconName } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
if (Platform.OS !== 'web')
  Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

type Tab = 'today' | 'qibla' | 'dhikr' | 'daily' | 'settings';
const TABS: [Tab, string][] = [['today', 'Today'], ['qibla', 'Qibla'], ['dhikr', 'Dhikr'], ['daily', 'Verse'], ['settings', 'Settings']];

function useNow() {
  const [at, setAt] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAt(new Date()), 10000);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && setAt(new Date()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  return at;
}

function Shell() {
  const inset = useSafeAreaInsets();
  const { ready, s, update } = useStore();
  const { isPremium } = usePurchases();
  const at = useNow();
  const [tab, setTab] = useState<Tab>('today');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const place = s.place;
  const now = useMemo(() => (place ? nowState(place, calcOf(s), at) : null), [place, s.method, s.asr, s.offsets, s.hijriShift, at]); // eslint-disable-line react-hooks/exhaustive-deps
  const theme = useMemo(() => themeFor(s.themeId, now?.period ?? 'maghrib', isPremium), [s.themeId, now?.period, isPremium]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Follow the phone when it has moved to another town.
  const placeRef = useRef(place);
  placeRef.current = place;
  const follow = useCallback(async () => {
    if (placeRef.current?.source !== 'gps') return;
    const r = await gpsPlace(false);
    const was = placeRef.current;
    if (r.ok && was?.source === 'gps' && distanceKm(was.lat, was.lng, r.place.lat, r.place.lng) > 3) update({ place: r.place });
  }, [update]);

  // Refill reminders on every open and whenever something that affects them changes.
  const [opens, setOpens] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && setOpens((n) => n + 1));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (ready && s.onboarded) void follow();
  }, [ready, s.onboarded, opens, follow]);
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => syncReminders(s, isPremium), 600);
    return () => clearTimeout(id);
  }, [ready, isPremium, opens, s.place, s.method, s.asr, s.offsets, s.hijriShift, s.h24, s.remind, s.lead, s.suhoor, s.friday, s.verseHour]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  const close = () => setSheet(null);
  const lightBar = theme.dark || tab === 'today' || !s.onboarded;

  return (
    <ThemeCtx.Provider value={theme}>
      <StatusBar style={lightBar ? 'light' : 'dark'} />
      {!s.onboarded || !place || !now ? (
        <Onboarding
          onDone={() => {
            update({ onboarded: true });
            if (!isPremium) setSheet({ name: 'paywall', from: 'welcome' });
          }}
        />
      ) : (
        <View style={{ flex: 1, backgroundColor: theme.page }}>
          <View style={{ flex: 1 }}>
            {tab === 'today' ? <Today now={now} at={at} open={setSheet} goDaily={() => setTab('daily')} /> : null}
            {tab === 'qibla' ? <QiblaScreen open={setSheet} /> : null}
            {tab === 'dhikr' ? <DhikrScreen open={setSheet} /> : null}
            {tab === 'daily' ? <Daily ymd={now.today.ymd} open={setSheet} /> : null}
            {tab === 'settings' ? <Settings now={now} open={setSheet} /> : null}
          </View>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', paddingTop: 8, paddingBottom: Math.max(inset.bottom, 10), backgroundColor: theme.panel, borderTopWidth: 1, borderColor: theme.line }}>
            {TABS.map(([id, name]) => {
              const on = id === tab;
              return (
                <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={name} onPress={() => (tap(), setTab(id))} style={{ flex: 1, alignItems: 'center', minHeight: 48 }}>
                  <Icon name={id as IconName} color={on ? theme.accent : theme.soft} size={26} />
                  <T k="small" c={on ? theme.accent : theme.soft} style={{ fontSize: 12, lineHeight: 17, fontFamily: on ? FONT.bold : FONT.medium }}>{name}</T>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
      <Modal visible={sheet !== null} animationType="slide" presentationStyle="fullScreen" onRequestClose={close}>
        <SafeAreaProvider>
          {sheet?.name === 'paywall' ? <Paywall from={sheet.from} onClose={close} /> : sheet ? <SheetView sheet={sheet} onClose={close} /> : null}
        </SafeAreaProvider>
      </Modal>
    </ThemeCtx.Provider>
  );
}

export default function App() {
  const [loaded, failed] = useFonts({ AmiriQuran_400Regular, Figtree_400Regular, Figtree_500Medium, Figtree_700Bold, ReemKufi_500Medium, ReemKufi_600SemiBold });
  if (!loaded && !failed) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <PurchaseProvider>
          <Shell />
        </PurchaseProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
