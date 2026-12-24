import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { allowReminders } from '../lib/reminders';
import { calcOf, useStore } from '../lib/store';
import { clock, METHODS, nowState, PRAYER_NAME, ROWS, type Place } from '../lib/times';
import { SkyPath } from '../SkyPath';
import { Button, Check, Group, IconBtn, Row, T, useTheme } from '../ui';
import { MethodPicker, PlacePicker } from './Sheets';

// Only used to draw the welcome picture, never for anyone's times.
const SAMPLE: Place = { name: '', country: null, lat: 41, lng: 0, tz: 'UTC', source: 'city' };

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [picking, setPicking] = useState(false);

  if (step === 0) {
    const at = new Date(Date.UTC(2026, 3, 10, 15, 0));
    const demo = nowState(SAMPLE, { method: 'MuslimWorldLeague', asr: 'standard', offsets: {}, hijriShift: 0 }, at);
    return (
      <LinearGradient colors={t.sky} locations={[0, 0.6, 1]} style={{ flex: 1, paddingTop: inset.top + 40 }}>
        <View style={{ paddingHorizontal: 26 }}>
          <T k="title" c="#fff" style={{ fontSize: 46, lineHeight: 58 }}>Noorvia</T>
          <T c="#fff" style={{ fontSize: 20, lineHeight: 29, marginTop: 10, maxWidth: 330 }}>Prayer times that follow the sun over your own town.</T>
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <SkyPath width={width} height={Math.min(360, height * 0.42)} day={demo.today} place={SAMPLE} at={at} next={null} theme={t} />
        </View>
        <View style={{ backgroundColor: t.page, paddingHorizontal: 22, paddingTop: 22, paddingBottom: inset.bottom + 18 }}>
          <T center style={{ marginBottom: 16 }}>Prayer times, qibla and dhikr are free. No account, no ads.</T>
          <Button title="Set my place" onPress={() => setStep(1)} />
        </View>
      </LinearGradient>
    );
  }

  const page = { flex: 1, backgroundColor: t.page, paddingTop: inset.top + 26, paddingHorizontal: 22, paddingBottom: inset.bottom + 14 };
  if (step === 1)
    return (
      <View style={page}>
        <T k="title">Where are you?</T>
        <T style={{ marginBottom: 18 }}>Your location sets the times and the qibla. It stays on your phone; Apple looks up the town name.</T>
        <PlacePicker onDone={(place) => (update({ place }), setStep(2))} />
      </View>
    );

  const place = s.place!;
  if (step === 2) {
    if (picking)
      return (
        <View style={[page, { paddingBottom: 0 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <T k="title" style={{ flex: 1 }}>Calculation</T>
            <IconBtn name="check" label="Done" onPress={() => setPicking(false)} />
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}><MethodPicker /></ScrollView>
          <Button title="Done" onPress={() => setPicking(false)} style={{ marginBottom: inset.bottom + 14, marginTop: 8 }} />
        </View>
      );
    const { today } = nowState(place, calcOf(s), new Date());
    const m = METHODS.find((x) => x.id === calcOf(s).method)!;
    return (
      <View style={page}>
        <ScrollView>
          <T k="title">{`Today in ${place.name}`}</T>
          <T>Compare these with your mosque. If they differ, change the calculation.</T>
          <Group>
            {ROWS.map((p, i) => <Row key={p} title={PRAYER_NAME[p]} right={clock(today[p], place.tz, s.h24)} last={i === 5} />)}
          </Group>
          <Group><Row title="Calculation" sub={`${m.name}, ${s.asr === 'hanafi' ? 'later Asr' : 'earlier Asr'}`} right="Change" onPress={() => setPicking(true)} last /></Group>
        </ScrollView>
        <Button title="These look right" onPress={() => setStep(3)} />
        <Button quiet title="Choose another place" onPress={() => setStep(1)} />
      </View>
    );
  }

  const finish = async (want: boolean) => {
    if (want && (await allowReminders())) update({ remind: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true } });
    onDone();
  };
  return (
    <View style={page}>
      <View style={{ flex: 1 }}>
        <T k="title">A reminder at each prayer?</T>
        <T>A notification when the time comes in. You can turn any prayer on or off later.</T>
        <Group>
          {(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map((p, i) => <Row key={p} title={PRAYER_NAME[p]} right={<Check />} last={i === 4} />)}
        </Group>
      </View>
      <Button title="Turn on reminders" onPress={() => void finish(true)} />
      <Button quiet title="Not now" onPress={() => void finish(false)} />
    </View>
  );
}
