import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateOrJoin, Invite } from '../components/pairing';
import { Btn, DemoBar, Icon, PadSheet, T, tap, useTheme } from '../components/ui';
import { WidgetSteps } from '../components/widget-steps';
import { PRIVACY_URL, TERMS_URL } from '../lib/legal';
import { looksAbusive } from '../lib/filter';
import { askPermission } from '../lib/notify';
import { useStore } from '../lib/store';
import { ROW } from '../lib/theme';

type Step = 'hello' | 'games' | 'name' | 'pair' | 'invite' | 'alerts' | 'widget';
const Ink = ({ c, children }: { c: string; children: string }) => <Text style={{ fontFamily: 'Gaegu_700Bold', fontSize: 26, lineHeight: ROW, color: c }}>{children}</Text>;

export default function Onboarding() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { local, set, demo, registerPush } = useStore();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [step, setStep] = useState<Step>(local.padId ? 'invite' : 'hello');
  const [name, setName] = useState(local.name);
  const [agreed, setAgreed] = useState(false);
  const finish = () => { set({ onboarded: true }); router.replace('/main'); };
  const body: Record<Step, () => React.ReactNode> = {
    hello: () => (
      <>
        <PadSheet style={{ marginBottom: 28, transform: [{ rotate: '-1.5deg' }] }}>
          <View style={{ paddingHorizontal: 20, paddingBottom: ROW }}>
            <Ink c={t.mine}>Dinner at ours tonight?</Ink><Ink c={t.theirs}>Yes! I&apos;ll bring dessert</Ink><Ink c={t.mine}>Not the coconut one</Ink><Ink c={t.theirs}>…the coconut one</Ink>
          </View>
        </PadSheet>
        <T k="title">One notepad, two iPhones</T>
        <T style={{ marginTop: 10, marginBottom: 26 }}>You both write on the same pad, each in your own ink. Put it on your Home Screens and it is there whenever you unlock.</T>
        <Btn title="Next" onPress={() => setStep('games')} />
      </>
    ),
    games: () => (
      <>
        <T k="title">Play a little, whenever you have a minute</T>
        <T style={{ marginTop: 10, marginBottom: 20 }}>Take a turn now, and your partner takes theirs later. The widget shows when it is your move.</T>
        <PadSheet paper="plain" style={{ marginBottom: 26 }}>
          <View style={{ padding: 18, gap: 14 }}>
            {[['Daily question', 'Answer in private. Both answers open together.'], ['This or That', 'Pick yours, then see theirs.'], ['Guess my drawing', 'You draw, they guess.'], ['Tic-tac-toe and word chain', 'One move at a time.'], ['Love quiz', 'How well do you remember their answers?']].map(([a, b], i) => (
              <View key={a}><T k="strong" c={i % 2 ? t.theirs : t.mine}>{a}</T><T k="small" c={t.ink}>{b}</T></View>
            ))}
          </View>
        </PadSheet>
        <Btn title="Next" onPress={() => setStep('name')} />
      </>
    ),
    name: () => (
      <>
        <T k="title">What does your partner call you?</T>
        <T style={{ marginTop: 10, marginBottom: 18 }}>This name shows next to what you write. No email or password needed.</T>
        <TextInput accessibilityLabel="Your name" value={name} onChangeText={setName} maxLength={24} autoCapitalize="words" autoCorrect={false} placeholder="Your name" placeholderTextColor={`${t.ink}80`} returnKeyType="done"
          style={{ backgroundColor: t.paper, borderRadius: 6, fontFamily: 'Gaegu_700Bold', fontSize: 30, color: t.mine, padding: 16 }} />
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => { tap(); setAgreed(!agreed); }} style={{ flexDirection: 'row', gap: 12, marginVertical: 22 }}>
          <View style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 2.5, borderColor: t.text, backgroundColor: agreed ? t.text : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{agreed ? <Icon name="check" size={20} color={t.desk} /> : null}</View>
          <T style={{ flex: 1 }}>I am 13 or older and agree to the terms: no threats, bullying, or sexual or illegal content. You can report or block at any time.</T>
        </Pressable>
        {looksAbusive(name) ? <T k="small" style={{ marginBottom: 12 }}>Choose another name. TwoPad doesn&apos;t allow threats, abuse or hate.</T> : null}
        <Btn title="Next" disabled={!agreed || !name.trim() || looksAbusive(name)} onPress={() => setStep('pair')} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26, marginTop: 16 }}>
          {[['Terms', TERMS_URL], ['Privacy', PRIVACY_URL]].map(([l, u]) => <Pressable key={l} accessibilityRole="link" hitSlop={12} onPress={() => void Linking.openURL(u)}><T k="small" style={{ textDecorationLine: 'underline' }}>{l}</T></Pressable>)}
        </View>
      </>
    ),
    pair: () => (
      <>
        <T k="title" style={{ marginBottom: 18 }}>Open your pad, {name.trim()}</T>
        <CreateOrJoin fresh name={name.trim()} initialCode={code} onDone={(joined) => setStep(joined ? 'alerts' : 'invite')} />
      </>
    ),
    invite: () => (
      <>
        <T k="title">Now invite your partner</T>
        <T style={{ marginTop: 10, marginBottom: 18 }}>They get TwoPad, type this code, and you are on the same pad.</T>
        <Invite />
        <Btn title="Next" style={{ marginTop: 14 }} onPress={() => setStep('alerts')} />
      </>
    ),
    alerts: () => (
      <>
        <T k="title">Hear about new notes and moves</T>
        <T style={{ marginTop: 10, marginBottom: 26 }}>{demo ? 'With a real partner, TwoPad tells you when they write or take a turn. The demo sends nothing.' : 'A short alert when your partner writes or takes a turn. It never shows what they wrote. It also helps the widget keep up. iOS asks you next.'}</T>
        <Btn title={demo ? 'Next' : 'Continue'} onPress={() => { if (demo) setStep('widget'); else void askPermission().then(registerPush).finally(() => setStep('widget')); }} />
      </>
    ),
    widget: () => (
      <>
        <T k="title" style={{ marginBottom: 14 }}>Put the pad on your Home Screen</T>
        <WidgetSteps />
        <Btn title="Open our pad" style={{ marginTop: 22 }} onPress={finish} />
      </>
    ),
  };
  const before: Partial<Record<Step, Step>> = { games: 'hello', name: 'games', pair: 'name' };
  return (
    <View style={{ flex: 1, backgroundColor: t.desk, paddingTop: inset.top }}>
      {demo ? <DemoBar /> : null}
      <ScrollView key={step} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 24, paddingTop: 12, paddingBottom: inset.bottom + 28, flexGrow: 1, justifyContent: 'center' }}>
        {before[step] ? <Pressable accessibilityRole="button" hitSlop={14} onPress={() => setStep(before[step]!)} style={{ position: 'absolute', top: 12, left: 22 }}><Icon name="back" color={t.text} /></Pressable> : null}
        <View style={{ paddingTop: before[step] ? 44 : 0 }}>{body[step]()}</View>
      </ScrollView>
    </View>
  );
}
