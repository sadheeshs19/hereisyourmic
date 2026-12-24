import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS, type Lesson } from '../data/lessons';
import { Icon } from '../icons';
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
        <Icon name="close" color={t.ink} />
      </Pressable>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Label>{`${lesson.mins} min read`}</Label>
        <Text style={{ fontFamily: FONTS.display, fontSize: 30, lineHeight: 38, color: t.ink, marginTop: 8 }}>{lesson.title}</Text>
        {lesson.body.map((p) => (
          <Body key={p} style={{ fontSize: 17, lineHeight: 26, marginTop: 16, color: t.ink }}>
            {p}
          </Body>
        ))}
        <Body style={{ fontSize: 13, marginTop: 24, color: t.faint }}>General wellness information. It does not replace advice from your doctor.</Body>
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
      <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 30, lineHeight: 38, color: t.ink }}>Things we wish we’d been told</Text>
      <Body style={{ marginTop: 6 }}>
        {read ? `${read} read so far` : 'Three-minute reads, in plain words'}
      </Body>
      <View style={{ marginTop: 18 }}>
        {LESSONS.map((l) => {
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
              <Card style={[styles.row]}>
                <View style={[styles.num, { backgroundColor: done ? t.leaf : t.paper, borderColor: done ? t.leaf : t.line }]}>
                  {done ? <Icon name="check" size={18} color={t.card} /> : locked ? <Icon name="lock" size={18} color={t.soft} /> : <Icon name="learn" size={18} color={t.accent} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 16, lineHeight: 22, color: t.ink }}>{l.title}</Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 2 }}>
                    {l.mins} min{locked ? ', in Ovella Plus' : l.free && !isPremium ? ', free' : ''}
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
  num: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
});
