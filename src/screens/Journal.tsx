import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../art';
import { EVENING_PROMPTS, MORNING_PROMPTS, pick } from '../data/content';
import { usePurchases } from '../purchases';
import { dayKey, useStore } from '../store';
import { FONTS, partOfDay } from '../theme';
import { Body, Button, Display, tap, useTheme } from '../ui';

const FREE_ENTRIES = 5;
/** Writing more is Premium. Reading, editing and deleting what she wrote never is. */
export const canWrite = (count: number, isPremium: boolean) => isPremium || count < FREE_ENTRIES;

type Draft = { id?: string; prompt: string; text: string };

export function Journal({ openPaywall }: { openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, saveEntry } = useStore();
  const { isPremium } = usePurchases();
  const [draft, setDraft] = useState<Draft | null>(null);
  const morning = partOfDay() === 'morning' || partOfDay() === 'day';
  const prompt = pick(morning ? MORNING_PROMPTS : EVENING_PROMPTS, dayKey());
  const room = canWrite(s.journal.length, isPremium);
  const left = FREE_ENTRIES - s.journal.length;

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 34 }}>
        <Display>Journal</Display>
        <Body style={{ marginTop: 4 }}>Kept on this phone. No one else can read it.</Body>

        <Pressable
          accessibilityRole="button"
          onPress={() => (tap(), room ? setDraft({ prompt, text: '' }) : openPaywall('Keep every reflection'))}
          style={({ pressed }) => [styles.ask, { backgroundColor: t.accent, opacity: pressed ? 0.92 : 1 }]}
        >
          <Text style={{ fontFamily: FONTS.display, fontSize: 24, lineHeight: 31, color: t.accentInk }}>{prompt}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22 }}>
            <Icon name={room ? 'journal' : 'lock'} size={18} color={t.accentInk} />
            <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.accentInk }}>{room ? 'Write a few lines' : 'Write more with Premium'}</Text>
          </View>
        </Pressable>
        {!isPremium && s.journal.length > 0 ? (
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.faint, marginTop: 10 }}>
            {left > 0 ? `${left} more free ${left === 1 ? 'reflection' : 'reflections'}.` : 'You\u2019ve used your free reflections. These are always yours to read and edit.'}
          </Text>
        ) : null}

        {s.journal.map((j) => (
          <Pressable key={j.id} accessibilityRole="button" onPress={() => (tap(), setDraft({ id: j.id, prompt: j.prompt, text: j.text }))} style={({ pressed }) => [styles.entry, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
            <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.goldInk }}>{new Date(j.at).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            <Text style={{ fontFamily: FONTS.verse, fontSize: 19, lineHeight: 28, color: t.ink, marginTop: 6 }}>{j.text}</Text>
            <Text style={{ fontFamily: FONTS.verseItalic, fontSize: 16, color: t.faint, marginTop: 6 }}>{j.prompt}</Text>
          </Pressable>
        ))}
        {!s.journal.length ? <Body style={{ textAlign: 'center', marginTop: 40 }}>Your reflections will gather here, newest first.</Body> : null}
      </ScrollView>

      <Modal visible={!!draft} animationType="slide" onRequestClose={() => setDraft(null)}>
        {draft ? (
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.paper, paddingTop: inset.top + 10, paddingBottom: inset.bottom + 14, paddingHorizontal: 22 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Close without saving" hitSlop={14} onPress={() => setDraft(null)} style={styles.x}>
                <Icon name="close" size={22} color={t.ink} />
              </Pressable>
              {draft.id ? (
                <Pressable
                  accessibilityRole="button"
                  hitSlop={14}
                  onPress={() =>
                    Alert.alert('Delete this reflection?', 'It can\u2019t be brought back.', [
                      { text: 'Keep it', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => (saveEntry({ ...draft, text: '' }), setDraft(null)) },
                    ])
                  }
                >
                  <Text style={{ fontFamily: FONTS.medium, fontSize: 15, color: t.soft }}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
            <Text style={{ fontFamily: FONTS.display, fontSize: 24, lineHeight: 31, color: t.ink, marginTop: 14 }}>{draft.prompt}</Text>
            <TextInput
              autoFocus
              multiline
              value={draft.text}
              accessibilityLabel={draft.prompt}
              onChangeText={(text) => setDraft({ ...draft, text })}
              placeholder="Write as you would speak."
              placeholderTextColor={t.faint}
              style={{ flex: 1, fontFamily: FONTS.verse, fontSize: 20, lineHeight: 30, color: t.ink, marginTop: 14, textAlignVertical: 'top' }}
            />
            <Button title="Save" disabled={!draft.text.trim()} onPress={() => (saveEntry(draft), setDraft(null))} />
          </KeyboardAvoidingView>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  ask: { borderRadius: 24, padding: 22, marginTop: 20 },
  entry: { paddingVertical: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  x: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
});
