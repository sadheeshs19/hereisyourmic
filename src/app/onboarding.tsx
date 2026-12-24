import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compare } from '../components/compare';
import { Back, Mark } from '../components/icons';
import { RoomArt } from '../components/roomart';
import { Button, Choice, IconButton, Palette, T, tap } from '../components/ui';
import { BUGS, CHANGES, matchStyle, Quiz, ROOMS, STYLES, styleOf, TONES } from '../lib/catalog';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const QUESTIONS = 5;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { update, aiReady } = useStore();
  const [step, setStep] = useState(0); // 0 welcome, 1 to 5 questions, 6 result
  const [q, setQ] = useState<Partial<Quiz>>({});

  const answer = <K extends keyof Quiz>(k: K, v: Quiz[K]) => {
    setQ(p => ({ ...p, [k]: v }));
    setTimeout(() => setStep(step + 1), 220);
  };
  const skip = () => {
    update({ onboarded: true });
    router.replace('/');
  };

  if (step === 0)
    return (
      <View style={{ flex: 1, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 10, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Mark size={30} />
          <Text style={st.brand}>Roomlark</Text>
        </View>
        <View style={{ flex: 1, maxHeight: 420, marginTop: 18 }}>
          <Compare intro before={<RoomArt look="before" />} after={<RoomArt look="boho" />} />
        </View>
        <Text style={[T.h1, { fontSize: 38, lineHeight: 41, marginTop: 24 }]}>See your room in a new style</Text>
        <Text style={[T.body, { marginTop: 8, marginBottom: 20 }]}>Take a photo, pick a look, and compare before and after.{aiReady ? ' Your first AI redesign is free.' : ''}</Text>
        <View style={{ marginTop: 'auto' }}>
          <Button label="Find my style" onPress={() => setStep(1)} />
          <Button kind="plain" label="Skip the quiz" onPress={skip} />
        </View>
      </View>
    );

  if (step > QUESTIONS) {
    const full = q as Quiz;
    const style = styleOf(matchStyle(full));
    const finish = (then: 'new' | 'home') => {
      update({ onboarded: true, room: full.room, style: style.id, change: full.change, tone: full.tone });
      router.replace('/');
      if (then === 'new') router.push('/new');
    };
    return (
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingHorizontal: 20, paddingBottom: 24 }}>
          <Text style={T.h2}>Your match</Text>
          <Text style={[T.h1, { fontSize: 42, lineHeight: 46 }]}>{style.name}</Text>
          <Text style={[T.body, { marginTop: 4 }]}>{style.line}.</Text>
          <View style={{ aspectRatio: 4 / 3, marginTop: 18 }}>
            <Compare before={<RoomArt look="before" />} after={<RoomArt look={style.id} />} afterLabel={style.name} />
          </View>
          <Text style={[T.small, { marginTop: 8 }]}>Our sample room, drawn. Yours will be a photo.</Text>
          <Text style={[T.h2, { marginTop: 22, marginBottom: 10 }]}>Your colours</Text>
          <Palette swatches={style.swatches} />
        </ScrollView>
        <View style={[st.foot, { paddingBottom: insets.bottom + 6 }]}>
          <Button label="Try it on my room" onPress={() => finish('new')} />
          <Button kind="plain" label="Look around first" onPress={() => finish('home')} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 14 }}>
        <IconButton label="Back" onPress={() => setStep(step - 1)}>
          <Back />
        </IconButton>
        <View style={st.track} accessible accessibilityLabel={`Question ${step} of ${QUESTIONS}`}>
          <View style={[st.fill, { width: `${(step / QUESTIONS) * 100}%` }]} />
        </View>
        <Pressable accessibilityRole="button" hitSlop={12} onPress={skip}>
          <Text style={T.link}>Skip</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 26, paddingBottom: insets.bottom + 24 }}>
        {step === 1 ? (
          <Ask title="Which room comes first?">
            {ROOMS.map(r => (
              <Choice key={r.id} label={r.name} on={q.room === r.id} onPress={() => answer('room', r.id)} />
            ))}
          </Ask>
        ) : null}
        {step === 2 ? (
          <>
            <Text style={[T.h1, { marginBottom: 18 }]}>Which one could you live in?</Text>
            <View style={{ gap: 12 }}>
              {STYLES.map((x, i) => (
                <Pressable
                  key={x.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Room ${i + 1}: ${x.line}`}
                  accessibilityState={{ selected: q.look === x.id }}
                  onPress={() => (tap(), answer('look', x.id))}
                  style={[st.pic, q.look === x.id && { borderColor: C.pine }]}
                >
                  <RoomArt look={x.id} label={false} />
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
        {step === 3 ? (
          <Ask title="What bugs you most about it now?">
            {BUGS.map(b => (
              <Choice key={b.id} label={b.name} on={q.bug === b.id} onPress={() => answer('bug', b.id)} />
            ))}
          </Ask>
        ) : null}
        {step === 4 ? (
          <Ask title="How should it feel?">
            {TONES.map(t => (
              <Choice key={t.id} label={t.name} on={q.tone === t.id} onPress={() => answer('tone', t.id)} />
            ))}
          </Ask>
        ) : null}
        {step === 5 ? (
          <Ask title="How much are you ready to change?">
            {CHANGES.map(c => (
              <Choice key={c.id} label={c.name} line={c.line} on={q.change === c.id} onPress={() => answer('change', c.id)} />
            ))}
          </Ask>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Ask({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Text style={[T.h1, { marginBottom: 18 }]}>{title}</Text>
      <View style={{ gap: 10 }}>{children}</View>
    </>
  );
}

const st = StyleSheet.create({
  brand: { fontFamily: F.display, fontSize: 21, letterSpacing: -0.3, color: C.text },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: C.pine },
  pic: { aspectRatio: 16 / 10, borderRadius: 12, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent' },
  foot: { paddingHorizontal: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg },
});
