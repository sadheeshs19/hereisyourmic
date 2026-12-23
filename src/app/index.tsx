import { Redirect, router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEMO, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

// A made-up chat to practise in. Nothing here is sent to anyone.
const THEM = ['hey! i finally tried making pasta from scratch this weekend', 'how was yours?'];

export default function Home() {
  const insets = useSafeAreaInsets();
  const { settings } = useStore();
  const [text, setText] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  if (!settings.consent) return <Redirect href="/onboarding" />;

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setSent(v => [...v, t]);
    setText('');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, paddingTop: insets.top + 8 }}>
      <View style={s.top}>
        <Text style={s.title}>Practice chat</Text>
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/settings')}>
          <Text style={s.link}>Your style</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={s.chat} keyboardShouldPersistTaps="handled">
        <Text style={s.note}>
          Try the keyboard here first. Tap the message box, hold the globe key, choose Softsend, then screenshot this chat.
          {DEMO ? ' This test version shows sample replies.' : ''}
        </Text>
        {THEM.map(t => (
          <Text key={t} selectable style={[s.bubble, s.them]}>{t}</Text>
        ))}
        {sent.map((t, i) => (
          <Text key={i} style={[s.bubble, s.me]}>{t}</Text>
        ))}
        {sent.length ? <Text style={s.note}>That’s all there is to it. In a real chat, it works the same way.</Text> : null}
      </ScrollView>
      <View style={[s.bar, { paddingBottom: insets.bottom + 10 }]}>
        <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}>
          <Text style={s.help}>Can’t find the keyboard? Open Settings</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <TextInput accessibilityLabel="Message" value={text} onChangeText={setText} multiline placeholder="Message" placeholderTextColor="#6B828B" style={s.input} />
          <Pressable accessibilityRole="button" onPress={send} disabled={!text.trim()} style={[s.send, !text.trim() && { opacity: 0.45 }]}>
            <Text style={s.sendText}>Send</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { color: C.ink, fontFamily: F.bold, fontSize: 26, letterSpacing: -0.4 },
  link: { color: C.ink, fontFamily: F.semi, fontSize: 16, textDecorationLine: 'underline' },
  chat: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  note: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginBottom: 10 },
  bubble: { fontFamily: F.body, fontSize: 17, lineHeight: 23, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 20, overflow: 'hidden', maxWidth: '82%' },
  them: { alignSelf: 'flex-start', backgroundColor: C.card, color: C.ink },
  me: { alignSelf: 'flex-end', backgroundColor: C.gold, color: C.ink },
  bar: { paddingHorizontal: 16, paddingTop: 4, borderTopWidth: 1, borderTopColor: C.line },
  help: { color: C.dim, fontFamily: F.semi, fontSize: 14 },
  input: { flex: 1, backgroundColor: C.card, borderRadius: 22, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 11, minHeight: 46, maxHeight: 130, color: C.ink, fontFamily: F.body, fontSize: 17 },
  send: { backgroundColor: C.ink, borderRadius: 23, height: 46, paddingHorizontal: 18, justifyContent: 'center' },
  sendText: { color: C.bg, fontFamily: F.bold, fontSize: 16 },
});
