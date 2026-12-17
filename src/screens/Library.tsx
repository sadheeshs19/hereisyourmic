import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORIES, WORDS, WORD_BY_ID, type Word } from '../data';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Display, Label, tap, useTheme } from '../ui';
import { WordCard } from '../WordCard';

type Tab = 'topics' | 'saved' | 'known';

export function Library({ openPaywall }: { openPaywall: (reason?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const { isPremium } = usePurchases();
  const [tab, setTab] = useState<Tab>('topics');
  const [open, setOpen] = useState<Word | null>(null);

  const list = (tab === 'saved' ? s.saved : s.learned).map((id) => WORD_BY_ID[id]).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 40 }}>
        <Label>Library</Label>
        <Display style={{ fontSize: 36, marginTop: 6 }}>Your words</Display>

        <View style={[styles.seg, { backgroundColor: t.card, borderColor: t.line }]}>
          {(
            [
              ['topics', 'Topics'],
              ['saved', `Saved ${s.saved.length}`],
              ['known', `Known ${s.learned.length}`],
            ] as [Tab, string][]
          ).map(([id, name]) => (
            <Pressable
              key={id}
              onPress={() => {
                tap();
                setTab(id);
              }}
              style={[styles.segBtn, tab === id && { backgroundColor: t.ink }]}
            >
              <Text style={{ fontFamily: FONTS.medium, color: tab === id ? t.paper : t.soft }}>{name}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'topics' ? (
          <>
            <Body style={{ marginBottom: 14, fontSize: 14 }}>Tick the topics you want in your daily words.</Body>
            {CATEGORIES.map((c) => {
              const locked = !c.free && !isPremium;
              const on = isPremium ? s.categories.includes(c.id) : c.free;
              const count = WORDS.filter((w) => w.category === c.id).length;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    tap();
                    if (locked) return openPaywall(`Unlock ${c.title.toLowerCase()}`);
                    const next = on ? s.categories.filter((x) => x !== c.id) : [...s.categories, c.id];
                    update({ categories: next.length ? next : [c.id] });
                  }}
                  style={[styles.topic, { backgroundColor: t.card, borderColor: on ? t.accent : t.line }]}
                >
                  <View style={[styles.glyph, { backgroundColor: c.tint }]}>
                    <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: '#2A2433' }}>{c.glyph}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.bold, color: t.ink, fontSize: 16 }}>{c.title}</Text>
                    <Text style={{ fontFamily: FONTS.body, color: t.soft, fontSize: 13, marginTop: 2 }}>
                      {c.blurb} {'\u00B7'} {count} words
                    </Text>
                  </View>
                  <Text style={{ fontSize: 18, color: locked ? t.faint : on ? t.accent : t.line }}>{locked ? '\u{1F512}' : on ? '\u25C9' : '\u25CB'}</Text>
                </Pressable>
              );
            })}
          </>
        ) : list.length === 0 ? (
          <Body style={{ marginTop: 30, textAlign: 'center' }}>
            {tab === 'saved' ? 'Tap Save on any word card and it lands here.' : 'Tap \u201CI know it\u201D on a card to mark a word as known.'}
          </Body>
        ) : (
          list.map((w) => (
            <Pressable
              key={w.id}
              onPress={() => {
                tap();
                setOpen(w);
              }}
              style={[styles.row, { borderColor: t.line }]}
            >
              <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: t.ink }}>{w.word}</Text>
              <Text numberOfLines={1} style={{ fontFamily: FONTS.body, fontSize: 14, color: t.soft, marginTop: 2 }}>
                {w.meaning}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>

      <Modal visible={open !== null} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(null)}>
          <Pressable style={{ paddingHorizontal: 14, paddingBottom: inset.bottom + 14 }}>{open ? <WordCard word={open} compact /> : null}</Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, marginTop: 20, marginBottom: 18 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10 },
  topic: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, borderWidth: 1, marginBottom: 10 },
  glyph: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  row: { paddingVertical: 14, borderBottomWidth: 1 },
  scrim: { flex: 1, backgroundColor: 'rgba(10,8,20,0.45)', justifyContent: 'flex-end' },
});
