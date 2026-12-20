import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back, Mark } from '../components/icons';
import { Chip, GhostButton, PrimaryButton, Stepper, T, tap } from '../components/ui';
import { WHYS } from '../lib/content';
import { dayKey } from '../lib/dates';
import { money } from '../lib/money';
import { Goal, goalLabel, useStore } from '../lib/store';
import { C, F, shadow } from '../lib/theme';

const STEPS = 9;

const GOALS: { id: Goal; title: string; sub: string }[] = [
  { id: 'cutback', title: 'Drink less', sub: 'Set a weekly limit that feels right' },
  { id: 'break', title: 'Take a 30-day break', sub: 'A reset to see how you feel' },
  { id: 'free', title: 'Go alcohol-free', sub: 'Build a life you don’t need a break from' },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name);
  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [baseline, setBaseline] = useState(profile.baselinePerWeek);
  const [whys, setWhys] = useState<string[]>(profile.whys);
  const [cost, setCost] = useState(profile.costPerDrink);
  const [limit, setLimit] = useState<number | null>(null);

  const suggested = useMemo(() => (goal === 'cutback' ? Math.max(0, Math.round(baseline / 2)) : 0), [goal, baseline]);
  const target = limit ?? suggested;
  const monthSaved = Math.max(0, (baseline - target) * cost * 4);

  const next = () => setStep(s => Math.min(STEPS - 1, s + 1));
  const back = () => setStep(s => Math.max(0, s - 1));

  const finish = () => {
    updateProfile({
      name: name.trim(),
      goal,
      baselinePerWeek: baseline,
      weeklyLimit: target,
      costPerDrink: cost,
      whys: whys.length ? whys : ['Feel in control'],
      startKey: dayKey(),
      onboarded: true,
    });
    router.replace('/');
    setTimeout(() => router.push({ pathname: '/paywall', params: { from: 'onboarding' } }), 50);
  };

  const canNext =
    step === 4 ? whys.length > 0 : true;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.top, { paddingTop: insets.top + 10 }]}>
        {step > 0 ? (
          <Pressable accessibilityLabel="Back" hitSlop={10} onPress={back} style={st.backBtn}>
            <Back color={C.text} size={11} />
          </Pressable>
        ) : (
          <View style={st.backBtn} />
        )}
        <View style={st.track}>
          <View style={[st.fill, { width: `${((step + 1) / STEPS) * 100}%` }]} />
        </View>
        <View style={st.backBtn} />
      </View>

      <ScrollView contentContainerStyle={st.body} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <View style={st.markWrap}>
              <Mark size={84} />
            </View>
            <Text style={[T.h1, { textAlign: 'center', marginTop: 28 }]}>Drink less.{'\n'}Feel more like you.</Text>
            <Text style={[T.dim, { textAlign: 'center', marginTop: 14, maxWidth: 320 }]}>
              A gentle, private space for women who want to change their relationship with alcohol. No labels, no lectures.
            </Text>
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={T.h2}>First, what should we call you?</Text>
            <Text style={[T.dim, { marginTop: 8 }]}>Just a first name or a nickname. It stays on your phone.</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={C.faint}
              style={st.input}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={next}
              maxLength={24}
            />
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={T.h2}>What would you like to change?</Text>
            <Text style={[T.dim, { marginTop: 8, marginBottom: 18 }]}>You can change this any time.</Text>
            {GOALS.map(g => (
              <Pressable
                key={g.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: goal === g.id }}
                onPress={() => {
                  tap();
                  setGoal(g.id);
                  setLimit(null);
                }}
                style={[st.option, goal === g.id && st.optionOn]}
              >
                <View style={[st.radio, goal === g.id && st.radioOn]} />
                <View style={{ flex: 1 }}>
                  <Text style={T.h3}>{g.title}</Text>
                  <Text style={[T.small, { marginTop: 3 }]}>{g.sub}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {step === 3 && (
          <View>
            <Text style={T.h2}>In a usual week, about how many drinks do you have?</Text>
            <Text style={[T.dim, { marginTop: 8 }]}>A glass of wine, a beer or a cocktail each count as one. A rough guess is perfect.</Text>
            <View style={st.bigBox}>
              <Stepper value={baseline} onChange={setBaseline} min={0} max={80} />
              <Text style={[T.small, { textAlign: 'center', marginTop: 10 }]}>drinks a week</Text>
            </View>
          </View>
        )}

        {step === 4 && (
          <View>
            <Text style={T.h2}>Why does this matter to you?</Text>
            <Text style={[T.dim, { marginTop: 8, marginBottom: 18 }]}>Pick as many as you like. We’ll remind you of these when it gets hard.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {WHYS.map(w => (
                <Chip key={w} label={w} on={whys.includes(w)} onPress={() => setWhys(p => (p.includes(w) ? p.filter(x => x !== w) : [...p, w]))} />
              ))}
            </View>
          </View>
        )}

        {step === 5 && (
          <View>
            <Text style={T.h2}>Roughly what does one drink cost you?</Text>
            <Text style={[T.dim, { marginTop: 8 }]}>Average it out between home and going out. We’ll show what you keep in your pocket.</Text>
            <View style={st.bigBox}>
              <Stepper value={cost} onChange={setCost} min={0} max={50} format={n => money(n, profile.currency)} />
            </View>
          </View>
        )}

        {step === 6 && (
          <View>
            <Text style={T.h2}>{goal === 'cutback' ? 'Set your weekly target' : 'Your target'}</Text>
            <Text style={[T.dim, { marginTop: 8 }]}>
              {goal === 'cutback'
                ? `Halving is a good start. You usually have about ${baseline}. Pick a number that feels doable, not perfect.`
                : goal === 'break'
                  ? 'For the next 30 days, your target is zero. Sundew will count your alcohol-free days with you.'
                  : 'Your target is zero. Sundew will count every alcohol-free day with you.'}
            </Text>
            <View style={st.bigBox}>
              {goal === 'cutback' ? (
                <Stepper value={target} onChange={n => setLimit(n)} min={0} max={Math.max(baseline, 1)} />
              ) : (
                <Text style={[T.h1, { fontSize: 44, textAlign: 'center' }]}>0</Text>
              )}
              <Text style={[T.small, { textAlign: 'center', marginTop: 10 }]}>drinks a week</Text>
            </View>
          </View>
        )}

        {step === 7 && (
          <View>
            <Text style={T.h2}>A quick note on safety</Text>
            <View style={[st.safety]}>
              <Text style={T.body}>
                If you drink heavily most days, stopping suddenly can be dangerous. If you get shaky, sweaty, anxious or unwell when you don’t drink, please talk to a doctor before you cut down.
              </Text>
              <Text style={[T.body, { marginTop: 12 }]}>
                Sundew is a self-help tool. It isn’t medical care. Free helplines are always one tap away under Get support.
              </Text>
            </View>
            <GhostButton label="See support options" onPress={() => router.push('/help')} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} textStyle={{ color: C.dew }} />
          </View>
        )}

        {step === 8 && (
          <View>
            <Text style={T.label}>Your plan</Text>
            <Text style={[T.h1, { marginTop: 8 }]}>{name.trim() ? `${name.trim()}, here’s your start.` : 'Here’s your start.'}</Text>
            <View style={[st.planCard]}>
              <PlanRow label="Goal" value={goalLabel(goal)} />
              <PlanRow label="Weekly target" value={`${target} drink${target === 1 ? '' : 's'}`} />
              <PlanRow label="Your reasons" value={(whys.length ? whys : ['Feel in control']).slice(0, 3).join(', ')} />
              <PlanRow label="Could keep each month" value={money(monthSaved, profile.currency)} last />
            </View>
            <Text style={[T.dim, { marginTop: 16 }]}>
              Each evening, a 10-second check-in. A short daily lesson. A calm button for when a craving hits. That’s it.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[st.footer, { paddingBottom: insets.bottom + 14 }]}>
        {step === 8 ? (
          <PrimaryButton label="Start my plan" onPress={finish} />
        ) : step === 7 ? (
          <PrimaryButton label="I understand" onPress={next} />
        ) : (
          <PrimaryButton label={step === 0 ? 'Let’s begin' : 'Continue'} onPress={next} disabled={!canNext} />
        )}
        {step === 0 ? <Text style={[T.small, { textAlign: 'center', marginTop: 12 }]}>Private by design: everything stays on your phone.</Text> : null}
        {step === 1 ? <GhostButton label="Skip" onPress={next} /> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function PlanRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[st.planRow, last && { borderBottomWidth: 0 }]}>
      <Text style={T.small}>{label}</Text>
      <Text style={[T.h3, { marginTop: 3 }]}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.surface2, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.dew },
  body: { padding: 24, paddingTop: 28, flexGrow: 1 },
  markWrap: { width: 140, height: 140, borderRadius: 70, backgroundColor: C.sunSoft, alignItems: 'center', justifyContent: 'center' },
  input: {
    marginTop: 24,
    backgroundColor: C.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontFamily: F.medium,
    fontSize: 20,
    color: C.text,
    borderWidth: 1.5,
    borderColor: C.line,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: C.line,
  },
  optionOn: { borderColor: C.plum, backgroundColor: '#F6EFF8' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint },
  radioOn: { borderColor: C.plum, borderWidth: 7 },
  bigBox: { marginTop: 36, backgroundColor: C.surface, borderRadius: 24, paddingVertical: 32, ...shadow },
  safety: { marginTop: 18, backgroundColor: C.sunSoft, borderRadius: 20, padding: 18 },
  planCard: { marginTop: 22, backgroundColor: C.surface, borderRadius: 22, paddingHorizontal: 18, ...shadow },
  planRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  footer: { paddingHorizontal: 24, paddingTop: 8 },
});
