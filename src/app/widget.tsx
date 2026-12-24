import { router } from 'expo-router';
import { View } from 'react-native';
import { Pick, Screen, T } from '../components/ui';
import { WidgetSteps } from '../components/widget-steps';
import { usePurchases } from '../lib/purchases';
import { useStore } from '../lib/store';
import { LOCKS } from '../lib/theme';

export default function Widget() {
  const { local, set } = useStore();
  const { isPremium } = usePurchases();
  return (
    <Screen title="Widgets">
      <WidgetSteps />
      <T k="head" style={{ marginTop: 26, marginBottom: 10 }}>Lock Screen widget shows</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{LOCKS.map((x) => { const lock = x.premium && !isPremium; return <Pick key={x.id} label={x.name} locked={lock} on={local.lock === x.id} onPress={() => (lock ? router.push('/paywall?from=lock') : set({ lock: x.id }))} />; })}</View>
      <T k="small" style={{ marginTop: 14 }}>Widgets show the pad you have open in TwoPad. Anyone who can see your Lock Screen can read the note on it.</T>
    </Screen>
  );
}
