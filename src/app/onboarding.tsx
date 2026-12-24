import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew } from '../components/Dew';
import { Back, Close } from '../components/icons';
import { Sky } from '../components/Sky';
import { Chip, GhostButton, PrimaryButton, Stepper, T, tap } from '../components/ui';
import { WHYS } from '../lib/content';
import { dayKey } from '../lib/dates';
import { LESSONS } from '../lib/lessons';
import { money } from '../lib/money';
import { useReduceMotion } from '../lib/motion';
import { MOMENTS, NeedId, NEEDS, needById, tinyPlan } from '../lib/plan';
import { usePro } from '../lib/pro';
import { scheduleDaily } from '../lib/reminders';
import { Goal, goalLabel, useStore } from '../lib/store';
import { C, F, shadow, SKIES } from '../lib/theme';

const STEPS = ['welcome', 'name', 'goal', 'moments', 'need', 'baseline', 'whys', 'cost', 'target', 'safety', 'reminder', 'plan'] as const;

const GOALS: { id: Goal; title: string; sub: string }[] = [
  { id: 'cutback', title: 'Drink less', sub: 'A weekly number that feels right to you' },
  { id: 'break', title: 'Take a 30-day break', sub: 'A pause, to see how it feels' },
  { id: 'free', title: 'Go alcohol-free', sub: 'One day, then another' },
];

const HOURS = [18, 19, 20, 21, 22];

function hourLabel(h: number) {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useStore();
  const { isPro } = usePro();
  const retake = profile.onboarded; // opened from Settings or Home by someone who already has a plan
  const reduce = useReduceMotion();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const [name, setName] = useState(profile.name);
  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [moments, setMoments] = useState<string[]>(profile.moments);
  const [need, setNeed] = useState<NeedId | ''>((needById(profile.need)?.id as NeedId) ?? '');
  const [baseline, setBaseline] = useState(profile.baselinePerWeek);
  const [whys, setWhys] = useState<string[]>(profile.whys);
  const [cost, setCost] = useState(profile.costPerDrink);
  const [limit, setLimit] = useState<number | null>(retake && profile.goal === 'cutback' ? profile.weeklyLimit : null);
  const [hour, setHour] = useState(profile.reminder.hour);
  const [reminderOn, setReminderOn] = useState(profile.reminder.on);
  const [asking, setAsking] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  const suggested = useMemo(() => (goal === 'cutback' ? Math.max(0, Math.round(baseline / 2)) : 0), [goal, baseline]);
  const target = goal === 'cutback' ? Math.min(limit ?? suggested, Math.max(baseline, 1)) : 0;
  const monthly = Math.max(0, (baseline - target) * cost * 4);

  // Each step fades in softly.
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (reduce) {
      fade.setValue(1);
      return;
    }
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: step === 'plan' ? 900 : 260, useNativeDriver: true }).start();
  }, [i, step, reduce, fade]);

  const next = () => setI(s => Math.min(STEPS.length - 1, s + 1));
  const back = () => setI(s => Math.max(0, s - 1));

  const finish = () => {
    updateProfile({
      name: name.trim(),
      goal,
      moments,
      need,
      baselinePerWeek: baseline,
      weeklyLimit: target,
      costPerDrink: cost,
      whys: whys.length ? whys : ['Feel in control'],
      reminder: { on: reminderOn, hour, minute: 0 },
      startKey: retake ? profile.startKey : dayKey(),
      onboarded: true,
    });
    router.replace('/');
    if (!retake && !isPro) setTimeout(() => router.push({ pathname: '/paywall', params: { from: 'onboarding' } }), 50);
  };

  const askReminder = async () => {
    setAsking(true);
    const ok = await scheduleDaily(hour, 0).catch(() => false);
    setAsking(false);
    setReminderOn(ok);
    next();
  };

  const canNext = step === 'moments' ? moments.length > 0 : step === 'need' ? !!need : step === 'whys' ? whys.length > 0 : true;
  const chosen = needById(need) ?? NEEDS[0];
  const tiny = tinyPlan(chosen, moments);
  const scene = step === 'welcome' || step === 'plan';
  const sceneH = insets.top + (step === 'welcome' ? 430 : 330);
  const growth = i < 4 ? 0 : i < 8 ? 1 : 2;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scene ? null : <Sky sky={SKIES[0]} height={insets.top + 220} hills={false} />}
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {scene ? <Sky sky={SKIES[0]} height={sceneH} /> : null}
        <View style={[st.top, { paddingTop: insets.top + 8 }]}>
          {i > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={6} onPress={back} style={st.navBtn}>
              <Back color={C.text} size={11} />
            </Pressable>
          ) : (
            <View style={st.navBtn} />
          )}
          {i > 0 && step !== 'plan' ? (
            <View accessibilityLabel={`Step ${i} of ${STEPS.length - 1}`} style={st.track}>
              <View style={[st.fill, { width: `${(i / (STEPS.length - 1)) * 100}%` }]} />
            </View>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {retake ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={6} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={st.navBtn}>
              <Close color={C.text} size={13} />
            </Pressable>
          ) : (
            <View style={st.navBtn} />
          )}
        </View>

        <Animated.View style={{ opacity: fade, flex: 1 }}>
          {step === 'welcome' && (
            <View>
              <View style={{ height: 430 - 52, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 44 }}>
                <Dew size={190} stage={1} mood="happy" float />
              </View>
              <View style={st.pad}>
                <Text accessibilityRole="header" style={[T.h1, st.center]}>
                  Drink a little less.{'\n'}Feel a little more you.
                </Text>
                <Text style={[T.body, st.center, { marginTop: 12, color: C.dim }]}>I’m Dew. A few gentle questions, and we’ll shape a plan around your evenings.</Text>
              </View>
            </View>
          )}

          {!scene && (
            <View style={st.pad}>
              <Dew size={78} stage={growth} mood={step === 'safety' ? 'awake' : 'happy'} float style={{ alignSelf: 'center', marginBottom: 14 }} />

              {step === 'name' && (
                <View>
                  <Ask title="What should I call you?" sub="A first name or a nickname. It stays on this phone." />
                  <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={C.faint} style={st.input} autoCapitalize="words" returnKeyType="next" onSubmitEditing={next} maxLength={24} />
                </View>
              )}

              {step === 'goal' && (
                <View>
                  <Ask title="What would feel good right now?" sub="You can change this any time." />
                  {GOALS.map(g => (
                    <Option
                      key={g.id}
                      title={g.title}
                      sub={g.sub}
                      on={goal === g.id}
                      onPress={() => {
                        setGoal(g.id);
                        setLimit(null);
                      }}
                    />
                  ))}
                </View>
              )}

              {step === 'moments' && (
                <View>
                  <Ask title="When does a drink usually call?" sub="Pick any that sound like you." />
                  {MOMENTS.map(m => (
                    <Option key={m.id} multi title={m.label} on={moments.includes(m.id)} onPress={() => setMoments(p => (p.includes(m.id) ? p.filter(x => x !== m.id) : [...p, m.id]))} />
                  ))}
                </View>
              )}

              {step === 'need' && (
                <View>
                  <Ask title="And what are you really after?" sub="The drink is often standing in for something. Pick the closest." />
                  {NEEDS.map(n => (
                    <Option key={n.id} title={n.label} on={need === n.id} onPress={() => setNeed(n.id)} />
                  ))}
                </View>
              )}

              {step === 'baseline' && (
                <View>
                  <Ask title="In a usual week, about how many drinks?" sub="A glass of wine, a beer or a cocktail each count as one. A rough guess is perfect, and no one else sees it." />
                  <View style={st.bigBox}>
                    <Stepper value={baseline} onChange={setBaseline} min={0} max={80} />
                    <Text style={[T.small, st.center, { marginTop: 8 }]}>drinks a week</Text>
                  </View>
                </View>
              )}

              {step === 'whys' && (
                <View>
                  <Ask title="What are you hoping for?" sub="I’ll keep these close for the harder moments." />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {Array.from(new Set([...WHYS, ...whys])).map(w => (
                      <Chip key={w} label={w} on={whys.includes(w)} onPress={() => setWhys(p => (p.includes(w) ? p.filter(x => x !== w) : [...p, w]))} />
                    ))}
                  </View>
                </View>
              )}

              {step === 'cost' && (
                <View>
                  <Ask title="Roughly what does one drink cost?" sub="Somewhere between home and a night out. We’ll count what you keep." />
                  <View style={st.bigBox}>
                    <Stepper value={cost} onChange={setCost} min={0} max={50} format={n => money(n, profile.currency)} />
                  </View>
                </View>
              )}

              {step === 'target' && (
                <View>
                  <Ask
                    title={goal === 'cutback' ? 'Choose your weekly number' : 'Your weekly number'}
                    sub={goal === 'cutback' ? `You said about ${baseline} is usual. Pick a number that feels doable, not perfect.` : goal === 'break' ? 'For the next 30 days it’s zero, and we’ll take them one at a time.' : 'It’s zero, and we’ll take the days one at a time.'}
                  />
                  <View style={st.bigBox}>
                    {goal === 'cutback' ? <Stepper value={target} onChange={n => setLimit(n)} min={0} max={Math.max(baseline, 1)} /> : <Text style={[st.center, { fontFamily: F.medium, fontSize: 44, color: C.text }]}>0</Text>}
                    <Text style={[T.small, st.center, { marginTop: 8 }]}>drinks a week</Text>
                  </View>
                </View>
              )}

              {step === 'safety' && (
                <View>
                  <Ask title="One thing, because I care" />
                  <View style={st.safety}>
                    <Text style={T.body}>
                      If you drink heavily most days, stopping suddenly can be dangerous. If you get shaky, sweaty, anxious or unwell when you don’t drink, please talk to a doctor before you cut down.
                    </Text>
                    <Text style={[T.body, { marginTop: 12 }]}>Sundew is a self-help tool. It isn’t medical care. Free helplines are always one tap away under Get support.</Text>
                  </View>
                  <GhostButton label="See support options" onPress={() => router.push('/help')} style={{ marginTop: 6 }} textStyle={{ color: C.dew, fontSize: 15 }} />
                </View>
              )}

              {step === 'reminder' && (
                <View>
                  <Ask title="When shall I say good evening?" sub="One quiet notification a day, to check in. It never mentions drinking on your lock screen." />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {HOURS.map(h => (
                      <Chip key={h} label={hourLabel(h)} on={hour === h} onPress={() => setHour(h)} />
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {step === 'plan' && (
            <View>
              <View style={{ height: 330 - 52, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40 }}>
                <Dew size={150} stage={2} mood="happy" float />
              </View>
              <View style={st.pad}>
                <Text style={[T.dim, st.center]}>{name.trim() ? `${name.trim()}, this is your plan` : 'This is your plan'}</Text>
                <Text accessibilityRole="header" style={[T.h1, st.center, { fontSize: 42, lineHeight: 50 }]}>
                  {chosen.plan}
                </Text>
                <Text style={[T.body, st.center, { color: C.dim }]}>{chosen.line}</Text>

                <View style={st.card}>
                  <Text style={T.label}>Your one small move</Text>
                  <Text style={st.move}>
                    {tiny.when}, {tiny.then}
                  </Text>
                </View>

                <View style={st.card}>
                  <PlanRow label="Goal" value={goalLabel(goal)} />
                  <PlanRow label="Weekly number" value={target === 0 ? 'Zero' : `${target} drink${target === 1 ? '' : 's'}, down from about ${baseline}`} hide={baseline === target && target > 0 ? `${target} drinks` : undefined} />
                  <PlanRow label="Hoping for" value={(whys.length ? whys : ['Feel in control']).slice(0, 3).join(', ')} />
                  {reminderOn ? <PlanRow label="Evening check-in" value={hourLabel(hour)} /> : null}
                  {monthly > 0 ? <PlanRow label="If you keep to it, you’d spend" value={`about ${money(monthly, profile.currency)} less a month`} /> : null}
                </View>

                <View style={st.card}>
                  <Text style={T.label}>Reading picked for you</Text>
                  {[1, ...chosen.lessons.slice(0, 2)].map(d => {
                    const l = LESSONS.find(x => x.day === d);
                    return l ? (
                      <View key={d} style={st.read}>
                        <Text style={[T.body, { flex: 1 }]}>{l.title}</Text>
                        <Text style={[T.small, { color: d <= 3 ? C.dew : C.plum }]}>{d <= 3 ? 'Free' : 'Plus'}</Text>
                      </View>
                    ) : null;
                  })}
                </View>
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={[st.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step === 'plan' ? (
          <PrimaryButton label={retake ? 'Save my plan' : 'Start my plan'} onPress={finish} />
        ) : step === 'reminder' ? (
          <>
            <PrimaryButton label={`Yes, ${hourLabel(hour)}`} onPress={askReminder} loading={asking} />
            <GhostButton
              label="Not now"
              onPress={() => {
                setReminderOn(profile.reminder.on);
                setHour(profile.reminder.hour);
                next();
              }}
            />
          </>
        ) : (
          <PrimaryButton label={step === 'welcome' ? 'Let’s begin' : step === 'safety' ? 'I understand' : 'Continue'} onPress={next} disabled={!canNext} />
        )}
        {step === 'welcome' ? <Text style={[T.small, st.center, { marginTop: 12 }]}>No account. Your check-ins stay on your phone.</Text> : null}
        {step === 'name' ? <GhostButton label="Skip" onPress={next} /> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function Ask({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text accessibilityRole="header" style={[T.h2, st.center]}>
        {title}
      </Text>
      {sub ? <Text style={[T.dim, st.center, { marginTop: 8 }]}>{sub}</Text> : null}
    </View>
  );
}

function Option({ title, sub, on, multi, onPress }: { title: string; sub?: string; on: boolean; multi?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: on } : { selected: on }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={[st.option, on && st.optionOn]}
    >
      <View style={{ flex: 1 }}>
        <Text style={T.h3}>{title}</Text>
        {sub ? <Text style={[T.small, { marginTop: 3 }]}>{sub}</Text> : null}
      </View>
      <View style={[st.radio, multi && { borderRadius: 8 }, on && st.radioOn]} />
    </Pressable>
  );
}

function PlanRow({ label, value, hide }: { label: string; value: string; hide?: string }) {
  return (
    <View style={{ paddingVertical: 8 }}>
      <Text style={T.small}>{label}</Text>
      <Text style={[T.h3, { marginTop: 2 }]}>{hide ?? value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10, height: undefined },
  navBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.75)', overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.dew },
  pad: { paddingHorizontal: 24, paddingTop: 16 },
  center: { textAlign: 'center' },
  input: { backgroundColor: C.surface, borderRadius: 24, paddingHorizontal: 20, paddingVertical: 17, fontFamily: F.medium, fontSize: 20, textAlign: 'center', color: C.text, borderWidth: 2, borderColor: C.line },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, backgroundColor: C.surface, borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14, marginBottom: 9, borderWidth: 2, borderColor: C.line },
  optionOn: { borderColor: C.plum, backgroundColor: C.lilacSoft },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint },
  radioOn: { borderColor: C.plum, borderWidth: 7 },
  bigBox: { backgroundColor: C.surface, borderRadius: 28, paddingVertical: 32, ...shadow },
  safety: { backgroundColor: C.sunSoft, borderRadius: 24, padding: 20 },
  card: { marginTop: 14, backgroundColor: C.surface, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 16, ...shadow },
  move: { fontFamily: F.serif, fontSize: 22, lineHeight: 31, color: C.text, marginTop: 6 },
  read: { flexDirection: 'row', alignItems: 'center', paddingTop: 10 },
  footer: { paddingHorizontal: 24, paddingTop: 8, backgroundColor: C.bg },
});
