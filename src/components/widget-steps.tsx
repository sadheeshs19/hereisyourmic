import { useState } from 'react';
import { View } from 'react-native';
import { Pick, T } from './ui';

const HOME = ['Touch and hold an empty part of your Home Screen until the apps jiggle.', 'Tap Edit in the top corner, then Add Widget.', 'Search for TwoPad.', 'Swipe to small, medium or large, then tap Add Widget.', 'Tap Done. Your partner does the same on their iPhone.'];
const LOCK = ['Touch and hold your Lock Screen, then tap Customize.', 'Choose Lock Screen, then tap the space under the clock.', 'Find TwoPad in the list and tap the widget you like.', 'Tap Done.'];
export function WidgetSteps() {
  const [lock, setLock] = useState(false);
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}><Pick label="Home Screen" on={!lock} onPress={() => setLock(false)} /><Pick label="Lock Screen" on={lock} onPress={() => setLock(true)} /></View>
      {(lock ? LOCK : HOME).map((x, i) => <View key={x} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}><T k="head" style={{ width: 20 }}>{i + 1}</T><T style={{ flex: 1 }}>{x}</T></View>)}
      <T k="small" style={{ marginTop: 4 }}>The widget refreshes through the day. iOS chooses the moment, so a new note can take a while to show. Opening TwoPad always shows the latest.</T>
    </View>
  );
}
