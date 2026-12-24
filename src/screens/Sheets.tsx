import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Linking, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SOURCES } from '../data/daily';
import { searchCities } from '../lib/cities';
import { gpsPlace } from '../lib/location';
import { usePurchases } from '../lib/purchases';
import { calcOf, localKey, useStore } from '../lib/store';
import { addDays, clock, dayTimes, METHODS, nowState, PRAYER_NAME, ROWS, suggestedMethod, wall, type Place } from '../lib/times';
import type { Sheet } from '../nav';
import { SUPPORT_EMAIL } from '../legal';
import { FONT } from '../theme';
import { Button, Check, Group, IconBtn, Row, Stepper, T, useTheme } from '../ui';
import { Saved } from './Daily';

export function PlacePicker({ onDone }: { onDone: (p: Place) => void }) {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const list = useMemo(() => searchCities(q), [q]);
  const useGps = async () => {
    setBusy(true);
    setErr(null);
    const r = await gpsPlace(true);
    setBusy(false);
    if (r.ok) onDone(r.place);
    else if (r.why === 'denied') setErr('Location is off for Noorvia. Turn it on in the Settings app, or choose a city below.');
    else setErr('Your location could not be found. Try again near a window, or choose a city below.');
  };
  return (
    <View style={{ flex: 1 }}>
      <Button title={busy ? 'Finding your location' : 'Use my location'} disabled={busy} onPress={useGps} />
      {busy ? <ActivityIndicator color={t.accent} style={{ marginTop: 10 }} /> : null}
      {err ? <T style={{ marginTop: 10 }} c={t.ink}>{err}</T> : null}
      <TextInput
        accessibilityLabel="Search for a city"
        placeholder="Search for a city"
        placeholderTextColor={t.soft}
        value={q}
        onChangeText={setQ}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={{ marginTop: 16, height: 50, borderRadius: 14, paddingHorizontal: 16, backgroundColor: t.panel, color: t.ink, fontFamily: FONT.body, fontSize: 17, borderWidth: 1, borderColor: t.line }}
      />
      <FlatList
        style={{ flex: 1, marginTop: 6 }}
        data={list}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(c) => `${c.name}${c.lat}${c.lng}`}
        ListEmptyComponent={<T style={{ marginTop: 16 }}>No city by that name. Try the nearest larger city.</T>}
        renderItem={({ item: { label, ...place } }) => <Row title={place.name} sub={label} onPress={() => onDone(place)} />}
      />
    </View>
  );
}

export function MethodPicker() {
  const { s, update } = useStore();
  const now = calcOf(s).method;
  const auto = suggestedMethod(s.place?.country);
  return (
    <>
      <T>Mosques and countries use different sun angles for Fajr and Isha. Pick the one your mosque follows.</T>
      <Group>
        {METHODS.map((m, i) => (
          <Row key={m.id} role="radio" checked={m.id === now} title={m.name} sub={m.id === auto ? `${m.note}. Common where you are.` : m.note} right={m.id === now ? <Check /> : null} onPress={() => update({ method: m.id })} last={i === METHODS.length - 1} />
        ))}
      </Group>
      <Group title="Asr time" note="Schools of law differ on when Asr begins. Choose the one you follow.">
        <Row role="radio" checked={s.asr === 'standard'} title="Earlier Asr" sub="Shafi’i, Maliki, Hanbali" right={s.asr === 'standard' ? <Check /> : null} onPress={() => update({ asr: 'standard' })} />
        <Row role="radio" checked={s.asr === 'hanafi'} title="Later Asr" sub="Hanafi" right={s.asr === 'hanafi' ? <Check /> : null} onPress={() => update({ asr: 'hanafi' })} last />
      </Group>
    </>
  );
}

function Offsets() {
  const { s, update } = useStore();
  if (!s.place) return null;
  const at = new Date();
  const { today } = nowState(s.place, calcOf(s), at);
  return (
    <>
      <T>Move any time by a few minutes so it matches your mosque’s timetable.</T>
      <Group>
        {ROWS.map((p, i) => (
          <Row key={p} title={PRAYER_NAME[p]} sub={clock(today[p], s.place!.tz, s.h24)} last={i === 5} right={<Stepper label={PRAYER_NAME[p]} min={-30} max={30} value={s.offsets[p] ?? 0} onChange={(v) => update((o) => ({ offsets: { ...o.offsets, [p]: v } }))} />} />
        ))}
      </Group>
      <Button quiet title="Set all to 0" onPress={() => update({ offsets: {} })} style={{ marginTop: 10 }} />
    </>
  );
}

function Timetable() {
  const t = useTheme();
  const { s } = useStore();
  const place = s.place!;
  const calc = calcOf(s);
  const days = useMemo(() => {
    const w = wall(new Date(), place.tz);
    return [...Array(30)].map((_, i) => dayTimes(place, calc, addDays(w, i)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, s.method, s.asr, s.offsets, s.hijriShift]);
  const short = (d: Date) => clock(d, place.tz, s.h24).replace(/ [AP]M/, '');
  const dayName = (d: (typeof days)[0]) => new Date(d.ymd.y, d.ymd.m - 1, d.ymd.d, 12).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const cell = { flex: 1, textAlign: 'right' as const, fontVariant: ['tabular-nums' as const] };
  return (
    <>
      <T>{`${place.name}, next 30 days`}</T>
      <View style={{ flexDirection: 'row', marginTop: 18, paddingBottom: 6 }}>
        <View style={{ width: 54 }} />
        {['Fajr', 'Rise', 'Dhuhr', 'Asr', 'Magh.', 'Isha'].map((h) => <T key={h} k="small" style={cell}>{h}</T>)}
      </View>
      {days.map((d) => (
        <View key={dayName(d)} style={{ flexDirection: 'row', paddingVertical: 9, borderTopWidth: 1, borderColor: t.line }}>
          <T k="small" c={t.ink} style={{ width: 54, fontFamily: FONT.bold }}>{dayName(d)}</T>
          {ROWS.map((p) => <T key={p} k="small" c={t.ink} style={cell}>{short(d[p])}</T>)}
        </View>
      ))}
      <Button
        title="Share timetable"
        style={{ marginTop: 20 }}
        onPress={() => void Share.share({ message: [`Prayer times, ${place.name}`, `Method: ${METHODS.find((m) => m.id === calc.method)!.name}`, '', ...days.map((d) => `${dayName(d)}: ${ROWS.map((p) => `${PRAYER_NAME[p]} ${clock(d[p], place.tz, s.h24)}`).join(', ')}`)].join('\n') }).catch(() => {})}
      />
    </>
  );
}

function History() {
  const t = useTheme();
  const { s, update } = useStore();
  const [text, setText] = useState('');
  const days = [...Array(14)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return { d, n: s.log[localKey(d)] ?? 0 };
  });
  const max = Math.max(33, ...days.map((x) => x.n));
  const add = () => {
    const v = text.trim();
    if (!v) return;
    update((o) => ({ custom: o.custom.includes(v) ? o.custom : [...o.custom, v], dhikrId: v, count: 0 }));
    setText('');
  };
  return (
    <>
      <T k="head">Last 14 days</T>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 150, marginTop: 12, gap: 5 }}>
        {days.map(({ d, n }) => (
          <View key={localKey(d)} accessible accessibilityLabel={`${localKey(d)}, ${n}`} style={{ flex: 1, alignItems: 'center' }}>
            {n ? <T k="small" style={{ fontSize: 10, lineHeight: 14 }}>{n}</T> : null}
            <View style={{ width: '100%', borderRadius: 4, height: Math.max(3, (n / max) * 108), backgroundColor: n ? t.accent : t.line }} />
            <T k="small" style={{ fontSize: 11 }}>{d.getDate()}</T>
          </View>
        ))}
      </View>
      <Group title="Your own dhikr">
        {s.custom.map((c) => <Row key={c} title={c} right={<IconBtn name="close" size={20} label={`Remove ${c}`} onPress={() => update((o) => ({ custom: o.custom.filter((x) => x !== c), dhikrId: o.dhikrId === c ? 'subhanallah' : o.dhikrId }))} />} />)}
        <TextInput accessibilityLabel="Your own dhikr" placeholder="Type a phrase" placeholderTextColor={t.soft} value={text} onChangeText={setText} maxLength={80} onSubmitEditing={add} returnKeyType="done" style={{ height: 54, color: t.ink, fontFamily: FONT.body, fontSize: 17 }} />
      </Group>
      <Button title="Add dhikr" disabled={!text.trim()} onPress={add} style={{ marginTop: 14 }} />
    </>
  );
}

function About() {
  const { s } = useStore();
  const m = METHODS.find((x) => x.id === calcOf(s).method)!;
  const link = (title: string, url: string, last?: boolean) => <Row title={title} last={last} onPress={() => void Linking.openURL(url)} />;
  return (
    <>
      <T k="head">Prayer times</T>
      <T>{`Worked out on your phone from the position of the sun, with the open-source Adhan library. You are using ${m.name} (${m.note}).`}</T>
      <T style={{ marginTop: 10 }}>In our checks against published timetables for eight cities, calculated times were within 2 minutes. Your mosque may set its own times, round them, or add a margin, and the difference can be larger. Far north and far south, twilight can last all night and Fajr and Isha are estimates.</T>
      <T style={{ marginTop: 10 }}>The times and the start of Ramadan are a guide, not a religious ruling. For fasting and prayer, follow your mosque or local authority.</T>
      <T k="head" style={{ marginTop: 24 }}>Qibla</T>
      <T>The bearing is the shortest path over the globe to the Kaaba. The number is precise; a phone compass can be off by 10 degrees or more near metal, magnets or cars.</T>
      <T k="head" style={{ marginTop: 24 }}>Hijri dates</T>
      <T>From the Umm al-Qura calendar. Months that begin with a local moon sighting can differ by a day or two, so you can shift the date in Settings. The date here changes at midnight, not at sunset.</T>
      <T k="head" style={{ marginTop: 24 }}>Quran text</T>
      <T>{`Arabic: Tanzil Quran Text, version ${SOURCES.arabic.version}. ${SOURCES.arabic.copyright}. ${SOURCES.arabic.license}. Used without any change. English: The Meaning of the Glorious Koran, ${SOURCES.english}.`}</T>
      <Group title="Links">
        {link('Adhan library (MIT licence)', 'https://github.com/batoulapps/adhan-js')}
        {link('Tanzil Project', 'https://tanzil.net')}
        {link('Report a wrong time', `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Noorvia: wrong time')}&body=${encodeURIComponent('City:\nPrayer:\nTime in the app:\nTime at my mosque:\n')}`, true)}
      </Group>
    </>
  );
}

const TITLES: Record<string, string> = { place: 'Your place', method: 'Calculation', offsets: 'Match your mosque', timetable: 'Timetable', history: 'Dhikr history', about: 'Sources and accuracy', saved: 'Saved passages' };
export function SheetView({ sheet, onClose }: { sheet: Exclude<Sheet, { name: 'paywall' }>; onClose: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { update } = useStore();
  const { isPremium } = usePurchases();
  const head = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 22, paddingRight: 12, paddingTop: inset.top + 14, paddingBottom: 8 }}>
      <T k="title" style={{ flex: 1, fontSize: 28 }}>{TITLES[sheet.name]}</T>
      <IconBtn name="close" label="Close" onPress={onClose} />
    </View>
  );
  if (sheet.name === 'place')
    return (
      <View style={{ flex: 1, backgroundColor: t.page }}>
        {head}
        <View style={{ flex: 1, paddingHorizontal: 22 }}>
          <PlacePicker onDone={(place) => (update({ place }), onClose())} />
        </View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: t.page }}>
      {head}
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: inset.bottom + 40 }}>
        {sheet.name === 'method' ? <MethodPicker /> : null}
        {sheet.name === 'offsets' ? <Offsets /> : null}
        {sheet.name === 'timetable' && isPremium ? <Timetable /> : null}
        {sheet.name === 'history' && isPremium ? <History /> : null}
        {sheet.name === 'about' ? <About /> : null}
        {sheet.name === 'saved' ? <Saved /> : null}
      </ScrollView>
    </View>
  );
}
