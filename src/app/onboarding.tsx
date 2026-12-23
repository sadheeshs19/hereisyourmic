import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, KeyboardSteps, SamplesInput, TonePicker } from '../components/ui';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const LAST = 4;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useStore();
  const [step, setStep] = useState(0);
  const next = () => (step === LAST ? router.replace('/') : setStep(step + 1));

  const agree = () => {
    update({ consent: true });
    next();
  };
  const photos = async () => {
    await ImagePicker.requestMediaLibraryPermissionsAsync().catch(() => {});
    next();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}>
      <View style={{ height: 44, justifyContent: 'center', paddingHorizontal: 24 }}>
        {step > 0 ? (
          <Pressable accessibilityRole="button" hitSlop={14} onPress={() => setStep(step - 1)}>
            <Text style={s.back}>Back</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView key={step} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <>
            <Text style={s.h1}>You like them. You just don’t know what to type.</Text>
            <View style={{ gap: 8, marginVertical: 20 }}>
              <Text style={[s.bubble, s.them]}>so what do you do for fun?</Text>
              <Text style={[s.bubble, s.draft]}>…</Text>
              <Text style={[s.bubble, s.me]}>Mostly long walks and bad films. What’s the last thing you watched?</Text>
            </View>
            <Text style={s.p}>Softsend is a keyboard. Show it the chat, and it gives you three replies that sound like a normal person. You choose, change it if you like, and send it yourself.</Text>
          </>
        )}
        {step === 1 && (
          <>
            <Text style={s.h1}>What gets shared</Text>
            <Text style={s.p}>When you tap a help button, that screenshot, copied message or draft goes to our server and to Anthropic, whose Claude AI writes the suggestions.</Text>
            <Text style={s.p}>Our server doesn’t save your chats. Softsend never sends what you type on the keyboard, and it never messages anyone for you.</Text>
            <Text style={s.p}>Softsend is for adults. By continuing, you confirm you’re 18 or older and agree to this.</Text>
          </>
        )}
        {step === 2 && (
          <>
            <Text style={s.h1}>How do you like to sound?</Text>
            <TonePicker value={settings.tone} onChange={tone => update({ tone })} />
            <Text style={[s.h2, { marginTop: 16 }]}>Paste a few texts you’ve sent</Text>
            <Text style={s.p}>One on each line, to anyone. This helps replies sound like you. You can skip it.</Text>
            <SamplesInput value={settings.samples} onChange={samples => update({ samples })} />
          </>
        )}
        {step === 3 && (
          <>
            <Text style={s.h1}>Let it see your newest screenshot</Text>
            <Text style={s.p}>Take a screenshot of the chat, and it appears in the keyboard, ready to tap. Softsend only looks for screenshots from the last 10 minutes.</Text>
            <Text style={s.p}>Choose “Allow Full Access” when your iPhone asks. If you’d rather not, you can copy their message instead.</Text>
          </>
        )}
        {step === 4 && (
          <>
            <Text style={s.h1}>Turn on the keyboard</Text>
            <KeyboardSteps />
          </>
        )}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, gap: 4 }}>
        {step === 0 && <Button label="Get started" onPress={next} />}
        {step === 1 && <Button label="I’m 18+ and I agree" onPress={agree} />}
        {step === 2 && <Button label="Continue" onPress={next} />}
        {step === 3 && <Button label="Continue" onPress={photos} />}
        {step === 4 && (
          <>
            <Button label="Open Settings" onPress={() => Linking.openSettings()} />
            <Button quiet label="I’ve turned it on" onPress={next} />
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingBottom: 24, gap: 14 },
  back: { color: C.dim, fontFamily: F.semi, fontSize: 16 },
  h1: { color: C.ink, fontFamily: F.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  h2: { color: C.ink, fontFamily: F.bold, fontSize: 20 },
  p: { color: C.dim, fontFamily: F.body, fontSize: 17, lineHeight: 25 },
  bubble: { fontFamily: F.body, fontSize: 17, lineHeight: 23, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 20, overflow: 'hidden', maxWidth: '82%' },
  them: { alignSelf: 'flex-start', backgroundColor: C.card, color: C.ink },
  draft: { alignSelf: 'flex-end', borderWidth: 1.5, borderColor: '#9DB3BB', borderStyle: 'dashed', color: C.dim },
  me: { alignSelf: 'flex-end', backgroundColor: C.gold, color: C.ink },
});
