import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chevron, Paw } from '../components/icons';
import { Chip, GhostButton, PrimaryButton, Stepper } from '../components/ui';
import { DAY, Profile, Size, WEEK, fmtMin, mealsPerDay, nightTripsLikely, pottyGapMinutes, startOfDay } from '../lib/puppy';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const SIZES: { id: Size; label: string; hint: string }[] = [
  { id: 'toy', label: 'Toy', hint: 'Under 5 kg grown, like a Chihuahua' },
  { id: 'small', label: 'Small', hint: '5 to 10 kg, like a Beagle' },
  { id: 'medium', label: 'Medium', hint: '10 to 25 kg, like a Border Collie' },
  { id: 'large', label: 'Large', hint: '25 to 45 kg, like a Labrador' },
  { id: 'giant', label: 'Giant', hint: 'Over 45 kg, like a Great Dane' },
];

const STEPS = 7;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const editing = !!store.profile;
  const p0 = store.profile;

  const today = startOfDay(Date.now());
  const [step, setStep] = useState(editing ? 1 : 0);
  const [name, setName] = useState(p0?.name ?? '');
  const [weeks, setWeeks] = useState(p0 ? Math.max(6, Math.round((Date.now() - p0.birth) / WEEK)) : 8);
  const [isHome, setIsHome] = useState(p0 ? p0.home <= today : true);
  const [homeDays, setHomeDays] = useState(p0 ? Math.round(Math.abs(p0.home - today) / DAY) : 0);
  const [size, setSize] = useState<Size>(p0?.size ?? 'medium');
  const [wake, setWake] = useState(p0?.wakeMin ?? 7 * 60);
  const [bed, setBed] = useState(p0?.bedMin ?? 22 * 60 + 30);

  const pup = name.trim() || 'your puppy';

  const profile: Profile = useMemo(() => {
    const home = isHome ? today - homeDays * DAY : today + Math.max(1, homeDays) * DAY;
    return { name: name.trim() || 'Puppy', birth: today - weeks * WEEK, home, size, wakeMin: wake, bedMin: bed };
  }, [name, weeks, isHome, homeDays, size, wake, bed, today]);

  const next = () => setStep(s => Math.min(STEPS - 1, s + 1));
  const back = () => (step > (editing ? 1 : 0) ? setStep(s => s - 1) : editing ? router.back() : undefined);

  const finish = () => {
    store.setProfile(profile);
    if (editing) {
      router.back();
      return;
    }
    router.replace('/main');
    router.push({ pathname: '/paywall', params: { from: 'onboarding' } });
  };

  let body: React.ReactNode = null;
  let cta = 'Continue';
  let canGo = true;

  if (step === 0) {
    cta = 'Let’s start';
    body = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={st.heroIcon}>
          <Paw size={46} color={C.accent} />
        </View>
        <Text style={st.big}>The first 90 days with your puppy, planned.</Text>
        <Text style={st.lead}>Potty times sized to their age, a week-by-week training plan, vaccine reminders and a socialising checklist. All in one place.</Text>
      </View>
    );
  } else if (step === 1) {
    canGo = name.trim().length > 0;
    body = (
      <>
        <Text style={st.q}>What is your puppy called?</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Name"
          placeholderTextColor={C.faint}
          style={st.input}
          autoFocus={!editing}
          maxLength={24}
          returnKeyType="next"
          onSubmitEditing={() => canGo && next()}
        />
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        <Text style={st.q}>How old is {pup} today?</Text>
        <Text style={st.help}>A rough age is fine. We use it for potty gaps, meals and the vaccine timeline.</Text>
        <Stepper value={weeks} onChange={setWeeks} min={6} max={30} format={v => `${v} weeks`} />
      </>
    );
  } else if (step === 3) {
    body = (
      <>
        <Text style={st.q}>Is {pup} home yet?</Text>
        <View style={st.row}>
          <Chip label="Already home" on={isHome} onPress={() => { setIsHome(true); setHomeDays(0); }} />
          <Chip label="Coming soon" on={!isHome} onPress={() => { setIsHome(false); setHomeDays(7); }} />
        </View>
        <Text style={[st.help, { marginTop: 22 }]}>{isHome ? 'How long ago did they come home?' : 'How many days until they come home?'}</Text>
        <Stepper
          value={homeDays}
          onChange={setHomeDays}
          min={isHome ? 0 : 1}
          max={isHome ? 80 : 60}
          format={v => (isHome ? (v === 0 ? 'Today' : v === 1 ? 'Yesterday' : `${v} days ago`) : v === 1 ? 'Tomorrow' : `In ${v} days`)}
        />
      </>
    );
  } else if (step === 4) {
    body = (
      <>
        <Text style={st.q}>How big will {pup} be as an adult?</Text>
        <Text style={st.help}>Small breeds need potty trips more often and smaller, more frequent meals.</Text>
        {SIZES.map(s => (
          <Pressable key={s.id} onPress={() => setSize(s.id)} style={[st.sizeRow, size === s.id && st.sizeRowOn]}>
            <Text style={[st.sizeLabel, size === s.id && { color: C.accentDeep }]}>{s.label}</Text>
            <Text style={st.sizeHint}>{s.hint}</Text>
          </Pressable>
        ))}
      </>
    );
  } else if (step === 5) {
    body = (
      <>
        <Text style={st.q}>When does your day start and end?</Text>
        <Text style={st.help}>We build {pup}'s routine around your day, and keep reminders inside these hours.</Text>
        <Text style={st.label}>Wake up</Text>
        <Stepper value={wake} onChange={setWake} min={4 * 60} max={11 * 60} step={30} format={fmtMin} />
        <Text style={[st.label, { marginTop: 18 }]}>Bedtime</Text>
        <Stepper value={bed} onChange={setBed} min={19 * 60} max={25 * 60} step={30} format={fmtMin} />
      </>
    );
  } else {
    cta = editing ? 'Save' : 'See my plan';
    const gap = pottyGapMinutes(profile);
    body = (
      <>
        <Text style={st.q}>{editing ? 'Updated plan' : `${profile.name}'s plan is ready`}</Text>
        <View style={st.summary}>
          <Fact k="Potty trips" v={`About every ${gap < 60 ? `${gap} min` : `${gap / 60} h`.replace('.5 h', '½ h')}`} sub="And right after sleeping, eating and playing." />
          <Fact k="Meals" v={`${mealsPerDay(profile)} a day`} sub="The last one at least 3 hours before bed." />
          <Fact k="Nights" v={nightTripsLikely(profile) ? 'One trip out' : 'Sleeping through'} sub={nightTripsLikely(profile) ? 'Normal until about 12 weeks old.' : 'Most puppies manage this from about 12 weeks.'} />
          <Fact k="Plan" v="13 weeks" sub={isHome ? 'Starting from the day they came home.' : 'With a getting-ready list until they arrive.'} last />
        </View>
      </>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.top, { paddingTop: insets.top + 8 }]}>
        {step > (editing ? 1 : 0) || editing ? (
          <Pressable accessibilityLabel="Back" onPress={back} hitSlop={10} style={st.back}>
            <Chevron dir="left" color={C.text} size={22} />
          </Pressable>
        ) : (
          <View style={st.back} />
        )}
        {step > 0 ? (
          <View style={st.dots}>
            {Array.from({ length: STEPS - 1 }).map((_, i) => (
              <View key={i} style={[st.dot, i < step && { backgroundColor: C.accent }]} />
            ))}
          </View>
        ) : null}
        <View style={st.back} />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 12 }} keyboardShouldPersistTaps="handled">
        {body}
      </ScrollView>
      <View style={{ padding: 24, paddingBottom: insets.bottom + 16 }}>
        <PrimaryButton label={cta} disabled={!canGo} onPress={() => (step === STEPS - 1 ? finish() : next())} />
        {step === 0 ? <Text style={st.fine}>Your puppy's details stay on this phone.</Text> : null}
        {editing && step < STEPS - 1 ? <GhostButton label="Save now" onPress={finish} style={{ marginTop: 6 }} /> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function Fact({ k, v, sub, last }: { k: string; v: string; sub: string; last?: boolean }) {
  return (
    <View style={[st.fact, !last && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
      <Text style={st.factK}>{k}</Text>
      <Text style={st.factV}>{v}</Text>
      <Text style={st.factSub}>{sub}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 22, height: 5, borderRadius: 3, backgroundColor: C.line },
  heroIcon: { width: 88, height: 88, borderRadius: 30, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  big: { fontFamily: F.serif, fontSize: 36, lineHeight: 42, color: C.text },
  lead: { fontFamily: F.body, fontSize: 17, lineHeight: 25, color: C.dim, marginTop: 16 },
  q: { fontFamily: F.serif, fontSize: 28, lineHeight: 34, color: C.text, marginBottom: 10 },
  help: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.dim, marginBottom: 16 },
  label: { fontFamily: F.semi, fontSize: 13, color: C.dim, marginBottom: 8 },
  input: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line, paddingHorizontal: 18, height: 60, fontFamily: F.medium, fontSize: 20, color: C.text, marginTop: 8 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  sizeRow: { backgroundColor: C.surface, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, padding: 14, marginBottom: 10 },
  sizeRowOn: { borderColor: C.accent, backgroundColor: '#FFF8F3' },
  sizeLabel: { fontFamily: F.semi, fontSize: 16, color: C.text },
  sizeHint: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  summary: { backgroundColor: C.surface, borderRadius: 22, borderWidth: 1, borderColor: C.line, paddingHorizontal: 18, marginTop: 8 },
  fact: { paddingVertical: 14 },
  factK: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: C.dim },
  factV: { fontFamily: F.serif, fontSize: 22, color: C.text, marginTop: 4 },
  factSub: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  fine: { fontFamily: F.body, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 12 },
});
