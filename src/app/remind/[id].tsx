import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Chip, s as ui } from '@/components/ui';
import { notify } from '@/lib/confirm';
import { usePro } from '@/lib/pro';
import { reminderText, suggestTone, TONES, type Tone } from '@/lib/reminder';
import { emptyBusiness, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

export default function Remind() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const { isPro } = usePro();
  const doc = store.getDoc(id);
  const business = store.business ?? emptyBusiness;
  const [tone, setTone] = useState<Tone>(() => (doc ? suggestTone(doc) : 'friendly'));
  const [text, setText] = useState(() => (doc ? reminderText(doc, business, tone) : ''));
  if (!doc) return null;

  const send = async () => {
    if (!isPro) {
      router.push({ pathname: '/paywall', params: { from: 'remind', doc: doc.id } });
      return;
    }
    try {
      const r = await Share.share({ message: text });
      if (r.action === Share.sharedAction) router.back();
    } catch {
      notify('Could not open sharing', 'Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16 }} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}>
          <Text style={ui.backText}>Close</Text>
        </Pressable>
        <Text style={ui.hTitle}>Remind {doc.client.name || 'your client'}</Text>
        <Text style={[ui.hSub, { marginBottom: 16 }]}>Pick a tone, change any words, then send it from your email or messages.</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {TONES.map((t) => (
            <Chip
              key={t.id}
              label={t.label}
              active={tone === t.id}
              onPress={() => {
                setTone(t.id);
                setText(reminderText(doc, business, t.id));
              }}
            />
          ))}
        </View>
        <TextInput accessibilityLabel="Reminder message" multiline value={text} onChangeText={setText} style={[ui.input, st.box]} />
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: insets.bottom + 12 }}>
        <Btn label={isPro ? 'Send reminder' : 'Send with Pro'} onPress={send} disabled={!text.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  box: { minHeight: 360, paddingTop: 14, paddingBottom: 14, lineHeight: 23, textAlignVertical: 'top', fontFamily: F.sans },
});
