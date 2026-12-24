import { View } from 'react-native';
import { Pick, Screen, T } from '../components/ui';
import { WidgetSteps } from '../components/widget-steps';
import { useStore } from '../lib/store';
import { LOCKS } from '../lib/theme';

export default function Widget() {
  const { local, set } = useStore();
  return (
    <Screen title="Widgets">
      <WidgetSteps />
      <T k="head" style={{ marginTop: 26, marginBottom: 10 }}>Lock Screen widget shows</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{LOCKS.map((x) => <Pick key={x.id} label={x.name} on={local.lock === x.id} onPress={() => set({ lock: x.id })} />)}</View>
      <T k="small" style={{ marginTop: 14 }}>Widgets show the pad you have open in TwoPad. Anyone who can see your Lock Screen can read the note on it.</T>
    </Screen>
  );
}
