import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORIES, WORDS, seededShuffle, type Word } from '../data';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Display, Label, useTheme } from '../ui';
import { WordCard } from '../WordCard';

export const FREE_DAILY = 5;

type Item = { kind: 'word'; word: Word } | { kind: 'lock' } | { kind: 'done' };

export function Learn({ openPaywall }: { openPaywall: (reason?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, markSeen } = useStore();
  const { isPremium } = usePurchases();
  const [h, setH] = useState(0);

  // Build today's list once per day and when premium or topics change, so cards do not jump while swiping.
  const items = useMemo<Item[]>(() => {
    const allowed = new Set(
      isPremium ? (s.categories.length ? s.categories : CATEGORIES.map((c) => c.id)) : ['everyday'],
    );
    const pool = seededShuffle(
      WORDS.filter((w) => allowed.has(w.category)),
      s.seed,
    );
    const seenToday = s.todaySeen.map((id) => pool.find((w) => w.id === id)).filter(Boolean) as Word[];
    const fresh = pool.filter((w) => !s.seenEver.includes(w.id) && !s.learned.includes(w.id));
    const review = pool.filter((w) => s.seenEver.includes(w.id) && !s.todaySeen.includes(w.id) && !s.learned.includes(w.id));
    if (!isPremium) {
      const left = Math.max(0, FREE_DAILY - seenToday.length);
      const list: Item[] = [...seenToday, ...fresh.slice(0, left)].map((w) => ({ kind: 'word', word: w }));
      return [...list, { kind: 'lock' }];
    }
    const words: Item[] = [...seenToday, ...fresh, ...review].map((w) => ({ kind: 'word', word: w }));
    return [...words, { kind: 'done' }];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPremium, s.categories.join(','), s.seed, s.todayDate]);

  const viewable = useRef(({ viewableItems }: { viewableItems: { item: Item | null }[] }) => {
    for (const v of viewableItems) if (v.item?.kind === 'word') markSeen(v.item.word.id);
  }).current;

  const onLayout = useCallback((e: LayoutChangeEvent) => setH(e.nativeEvent.layout.height), []);
  const goal = isPremium ? s.dailyGoal : FREE_DAILY;
  const doneToday = Math.min(s.todaySeen.length, goal);

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: inset.top + 6 }}>
      <View style={styles.head}>
        <View>
          <Label>Today</Label>
          <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: t.ink, marginTop: 2 }}>
            {doneToday} of {goal} words
          </Text>
        </View>
        <View style={[styles.streak, { backgroundColor: t.card, borderColor: t.line }]}>
          <Text style={{ fontSize: 16, color: t.accent }}>{'\u2739'}</Text>
          <Text style={{ fontFamily: FONTS.bold, color: t.ink, marginLeft: 6 }}>{s.streak}</Text>
          <Text style={{ fontFamily: FONTS.body, color: t.soft, marginLeft: 4, fontSize: 13 }}>day{s.streak === 1 ? '' : 's'}</Text>
        </View>
      </View>
      <View style={[styles.progress, { backgroundColor: t.line }]}>
        <View style={{ width: `${(doneToday / goal) * 100}%`, height: '100%', backgroundColor: t.accent, borderRadius: 2 }} />
      </View>

      <View style={{ flex: 1 }} onLayout={onLayout}>
        {h > 0 ? (
          <FlatList
            data={items}
            keyExtractor={(it, i) => (it.kind === 'word' ? it.word.id : `${it.kind}${i}`)}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            onViewableItemsChanged={viewable}
            viewabilityConfig={{ itemVisiblePercentThreshold: 70 }}
            getItemLayout={(_, i) => ({ length: h, offset: h * i, index: i })}
            renderItem={({ item }) => (
              <View style={{ height: h, paddingHorizontal: 16, paddingVertical: 12 }}>
                {item.kind === 'word' ? (
                  <WordCard word={item.word} />
                ) : item.kind === 'lock' ? (
                  <EndCard
                    title={`That is your ${FREE_DAILY} free words for today`}
                    text="Premium has no daily limit and opens all seven topics, from confident speaking to beautiful rare words."
                    action="Keep learning"
                    onPress={() => openPaywall('Keep learning today')}
                    foot="Or come back tomorrow for 5 more."
                  />
                ) : (
                  <EndCard title="You have seen every word here" text="Turn on more topics in Library, or practise the words you have met." />
                )}
              </View>
            )}
          />
        ) : null}
      </View>
      <Text style={{ textAlign: 'center', fontFamily: FONTS.body, fontSize: 12, color: t.faint, paddingBottom: 6 }}>Swipe up for the next word</Text>
    </View>
  );
}

function EndCard({ title, text, action, onPress, foot }: { title: string; text: string; action?: string; onPress?: () => void; foot?: string }) {
  const t = useTheme();
  return (
    <View style={[styles.end, { backgroundColor: t.ink }]}>
      <Text style={{ fontSize: 44, color: t.accent }}>{'\u2726'}</Text>
      <Display style={{ color: t.paper, textAlign: 'center', marginTop: 12 }}>{title}</Display>
      <Body style={{ color: t.paper, opacity: 0.8, textAlign: 'center', marginTop: 12 }}>{text}</Body>
      {action && onPress ? <Button title={action} onPress={onPress} style={{ marginTop: 28, alignSelf: 'stretch' }} /> : null}
      {foot ? <Body style={{ color: t.paper, opacity: 0.6, marginTop: 14, fontSize: 14 }}>{foot}</Body> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22 },
  streak: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  progress: { height: 4, borderRadius: 2, marginHorizontal: 22, marginTop: 12, overflow: 'hidden' },
  end: { flex: 1, borderRadius: 32, padding: 28, alignItems: 'center', justifyContent: 'center' },
});
