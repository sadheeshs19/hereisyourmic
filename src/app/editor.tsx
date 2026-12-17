import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back, Play } from '../components/icons';
import { GhostButton, IconButton, tap } from '../components/ui';
import { useStore } from '../lib/store';
import { readTime, wordCount } from '../lib/text';
import { C, F } from '../lib/theme';

export default function Editor() {
  const insets = useSafeAreaInsets();
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const { getScript, saveScript, deleteScript, settings } = useStore();
  const existing = getScript(id);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [body, setBody] = useState(existing?.body ?? '');
  const dirty = useRef(false);

  // Save as you type (lightly debounced).
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => saveScript({ id, title: title.trim(), body, updatedAt: Date.now() }), 400);
    return () => clearTimeout(t);
  }, [title, body, id, saveScript]);

  const words = wordCount(body);

  const leave = () => {
    if (!title.trim() && !body.trim() && fresh) deleteScript(id);
    router.back();
  };

  const start = () => {
    if (!body.trim()) {
      Alert.alert('Nothing to read yet', 'Write or paste your script first.');
      return;
    }
    saveScript({ id, title: title.trim() || firstLine(body), body, updatedAt: Date.now() });
    router.push({ pathname: '/prompter', params: { id } });
  };

  const remove = () => {
    Alert.alert('Delete this script?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteScript(id);
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.bar, { paddingTop: insets.top + 8 }]}>
        <IconButton label="Back" onPress={leave}>
          <Back />
        </IconButton>
        <Text style={st.count}>
          {words} words · {readTime(words, settings.wpm)} at {settings.wpm} wpm
        </Text>
        {existing && !fresh ? <GhostButton label="Delete" onPress={remove} textStyle={{ color: C.faint }} /> : <View style={{ width: 44 }} />}
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        <TextInput
          value={title}
          onChangeText={t => {
            dirty.current = true;
            setTitle(t);
          }}
          placeholder="Title"
          placeholderTextColor={C.faint}
          style={st.title}
          returnKeyType="next"
        />
        <TextInput
          value={body}
          onChangeText={t => {
            dirty.current = true;
            setBody(t);
          }}
          placeholder={'Write or paste what you want to say.\n\nTip: short sentences read best, and a blank line gives you a pause.'}
          placeholderTextColor={C.faint}
          style={st.body}
          multiline
          autoFocus={!!fresh}
          textAlignVertical="top"
          scrollEnabled={false}
        />
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Pressable
          onPress={() => {
            tap();
            start();
          }}
          style={({ pressed }) => [st.start, pressed && { transform: [{ scale: 0.98 }] }]}
        >
          <Play color={C.ink} size={13} />
          <Text style={st.startText}>Start prompter</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function firstLine(s: string) {
  const l = s.trim().split('\n')[0] ?? '';
  return l.length > 40 ? l.slice(0, 40) + '…' : l;
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  count: { color: C.faint, fontFamily: F.medium, fontSize: 12 },
  title: { color: C.text, fontFamily: F.serif, fontSize: 30, letterSpacing: -0.5, paddingVertical: 12 },
  body: { color: C.text, fontFamily: F.body, fontSize: 18, lineHeight: 28, minHeight: 300 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: 'rgba(13,14,17,0.94)' },
  start: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: C.glint, height: 56, borderRadius: 18 },
  startText: { color: C.ink, fontFamily: F.semi, fontSize: 16 },
});
