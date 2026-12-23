import { router } from 'expo-router';
import React from 'react';
import { KeyboardAvoidingView, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, KeyboardSteps, SamplesInput, TonePicker } from '../components/ui';
import { API_URL, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useStore();
  const stop = () => {
    update({ consent: false });
    router.dismissTo('/');
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, paddingTop: insets.top + 8 }}>
      <Pressable accessibilityRole="button" hitSlop={14} onPress={() => router.back()} style={{ paddingHorizontal: 24, paddingVertical: 10 }}>
        <Text style={s.back}>Back</Text>
      </Pressable>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 32, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>Your style</Text>
        <TonePicker value={settings.tone} onChange={tone => update({ tone })} />
        <Text style={s.h2}>Texts you’ve sent</Text>
        <SamplesInput value={settings.samples} onChange={samples => update({ samples })} />
        <Text style={s.h2}>Keyboard setup</Text>
        <KeyboardSteps />
        <Button label="Open Settings" onPress={() => Linking.openSettings()} />
        <View style={{ marginTop: 12 }}>
          {API_URL ? <Button quiet label="Privacy policy" onPress={() => Linking.openURL(`${API_URL}/privacy.html`)} /> : null}
          <Button quiet label="Email support" onPress={() => Linking.openURL('mailto:snowparkinteractive@gmail.com?subject=Softsend')} />
          <Button quiet label="Stop sharing chats with the AI" onPress={stop} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  back: { color: C.dim, fontFamily: F.semi, fontSize: 16 },
  h1: { color: C.ink, fontFamily: F.bold, fontSize: 32, letterSpacing: -0.6 },
  h2: { color: C.ink, fontFamily: F.bold, fontSize: 20, marginTop: 14 },
});
