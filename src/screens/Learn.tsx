import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS, type Lesson } from '../data/lessons';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Card, Label, ThemeProvider, tap, useTheme } from '../ui';

function Reader({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { markRead } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: inset.top + 8, paddingBottom: inset.bottom + 14, paddingHorizontal: 22 }}>
      <Pressable accessibilityLabel="Close" hitSlop={16} onPress={onClose} style={{ alignSelf: 'flex-end', padding: 8 }}>
        <Text style={{ fontSize: 20, color: t.faint }}>{'\u2715'}</Text>
      </Pressable>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Label>{`${lesson.mins} min read`}</Label>
        <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: t.ink, marginTop: 8, letterSpacing: -0.6 }}>{lesson.title}</Text>
        {lesson.body.map((p) => (
          <Body key={p} style={{ fontSize: 17, lineHeight: 26, marginTop: 16, color: t.ink }}>
            {p}
          </Body>
        ))}
        <Body style={{ fontSize: 12, marginTop: 24, color: t.faint }}>General wellness information. It does not replace advice from your doctor.</Body>
      </ScrollView>
      <Button
        title="Done"
        style={{ marginTop: 12 }}
        onPress={() => {
          markRead(lesson.id);
          onClose();
        }}
      />
    </View>
  );
}

export function Learn({ openPaywall }: { openPaywall: (reason?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s } = useStore();
  const { isPremium } = usePurchases();
  const [open, setOpen] = useState<Lesson | null>(null);
  const read = s.readLessons.length;

  return (
    <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Label>Learn</Label>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: t.ink, marginTop: 6, letterSpacing: -0.6 }}>Short reads, real habits</Text>
      <Body style={{ marginTop: 6 }}>
        {read} of {LESSONS.length} read
      </Body>
      <View style={{ marginTop: 18 }}>
        {LESSONS.map((l, i) => {
          const locked = !l.free && !isPremium;
          const done = s.readLessons.includes(l.id);
          return (
            <Pressable
              key={l.id}
              onPress={() => {
                tap();
                if (locked) openPaywall('Read every lesson');
                else setOpen(l);
              }}
            >
              <Card style={[styles.row, { opacity: locked ? 0.7 : 1 }]}>
                <View style={[styles.num, { backgroundColor: done ? t.leaf : t.paper, borderColor: done ? t.leaf : t.line }]}>
                  <Text style={{ fontFamily: FONTS.bold, color: done ? t.paper : t.soft }}>{done ? '\u2713' : i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.display, fontSize: 18, color: t.ink }}>{l.title}</Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 2 }}>
                    {l.mins} min{locked ? '  \u00B7  \u{1F512} Plus' : l.free && !isPremium ? '  \u00B7  Free' : ''}
                  </Text>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>
      <Modal visible={Boolean(open)} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setOpen(null)}>
        <ThemeProvider>{open ? <Reader lesson={open} onClose={() => setOpen(null)} /> : null}</ThemeProvider>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingVertical: 14 },
  num: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
});
