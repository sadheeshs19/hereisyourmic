import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arabicNumber, BASMALA, globalIndex, HAS_ENGLISH, showBasmala, surah } from '../data/quran';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Button, Label, tap, useTheme } from '../ui';
import { shareVerse, Verse } from '../Verse';

export function TopBar({ title, sub, onBack, right }: { title: string; sub?: string; onBack: () => void; right?: React.ReactNode }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: inset.top + 6, borderColor: t.line, backgroundColor: t.paper }]}>
      <Pressable accessibilityLabel="Back" hitSlop={14} onPress={onBack} style={styles.back}>
        <Text style={{ fontSize: 26, color: t.ink, marginTop: -3 }}>{'\u2039'}</Text>
      </Pressable>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text numberOfLines={1} style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>{title}</Text>
        {sub ? <Text numberOfLines={1} style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint, marginTop: 1 }}>{sub}</Text> : null}
      </View>
      <View style={styles.back}>{right}</View>
    </View>
  );
}

// Actions for one verse: bookmark, note (Premium), share, and "I'm reading here".
export function VerseSheet({ target, onClose, openPaywall }: { target: { s: number; a: number } | null; onClose: () => void; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s: st, toggleBookmark, setNote, update } = useStore();
  const { isPremium } = usePurchases();
  const [writing, setWriting] = useState<string | null>(null);
  if (!target) return null;
  const { s, a } = target;
  const marked = st.bookmarks.some((b) => b.s === s && b.a === a);
  const key = `${s}:${a}`;
  const close = () => {
    setWriting(null);
    onClose();
  };
  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap} pointerEvents="box-none">
        <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: inset.bottom + 16 }]}>
          <Label>{`${surah(s).tr} \u00B7 verse ${a}`}</Label>
          {writing !== null ? (
            <>
              <TextInput
                autoFocus
                multiline
                value={writing}
                onChangeText={setWriting}
                placeholder="What does this verse mean to you today?"
                placeholderTextColor={t.faint}
                style={[styles.noteInput, { borderColor: t.line, color: t.ink, fontFamily: FONTS.body }]}
              />
              <Button
                title="Save note"
                onPress={() => {
                  setNote(s, a, writing);
                  close();
                }}
              />
            </>
          ) : (
            <View style={{ marginTop: 10 }}>
              {[
                [marked ? 'Remove bookmark' : 'Bookmark', () => (toggleBookmark(s, a), close())],
                [
                  st.notes[key] ? 'Edit my note' : 'Write a note',
                  () => (isPremium ? setWriting(st.notes[key] ?? '') : (close(), openPaywall('Keep notes on any verse'))),
                ],
                ['Share this verse', () => (shareVerse(s, a), close())],
                ['Continue from here next time', () => (update({ last: { s, a } }), close())],
              ].map(([label, fn]) => (
                <Pressable
                  key={label as string}
                  onPress={() => {
                    tap();
                    (fn as () => void)();
                  }}
                  style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>{label as string}</Text>
                  {label === 'Write a note' && !isPremium ? <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: t.accent }}>Premium</Text> : null}
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Display options shared by every reading screen.
export function ReadingOptions({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  if (!visible) return null;
  const Toggle = ({ label, on, onPress, disabled }: { label: string; on: boolean; onPress: () => void; disabled?: boolean }) => (
    <Pressable disabled={disabled} onPress={() => (tap(), onPress())} style={[styles.row, { borderColor: t.line, opacity: disabled ? 0.4 : 1 }]}>
      <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>{label}</Text>
      <View style={[styles.switch, { backgroundColor: on ? t.accent : t.faint }]}>
        <View style={[styles.knob, { alignSelf: on ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: inset.bottom + 16, position: 'absolute', left: 0, right: 0, bottom: 0 }]}>
        <Label>Reading</Label>
        <Toggle label="Arabic" on={s.showArabic} onPress={() => update({ showArabic: !s.showArabic, showEnglish: s.showArabic ? true : s.showEnglish })} disabled={!HAS_ENGLISH} />
        <Toggle label="English meaning" on={s.showEnglish && HAS_ENGLISH} onPress={() => update({ showEnglish: !s.showEnglish, showArabic: s.showEnglish ? true : s.showArabic })} disabled={!HAS_ENGLISH} />
        <View style={[styles.row, { borderColor: t.line }]}>
          <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>Arabic size</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[-2, 2].map((d) => (
              <Pressable key={d} onPress={() => (tap(), update({ arabicSize: Math.min(44, Math.max(20, s.arabicSize + d)) }))} style={[styles.size, { borderColor: t.line }]}>
                <Text style={{ fontFamily: FONTS.arabic, fontSize: d < 0 ? 16 : 24, color: t.ink }}>{'\u0623'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        {!HAS_ENGLISH ? (
          <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 10 }}>The English meaning isn{'\u2019'}t in this test build yet.</Text>
        ) : null}
      </View>
    </Modal>
  );
}

export function Reader({ s, startAyah, onBack, openPaywall }: { s: number; startAyah?: number; onBack: () => void; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s: st, markRead } = useStore();
  const info = surah(s);
  const [sheet, setSheet] = useState<{ s: number; a: number } | null>(null);
  const [opts, setOpts] = useState(false);
  const list = useRef<FlatList<number>>(null);
  const pending = useRef<Set<number>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const data = useMemo(() => Array.from({ length: info.ayas }, (_, i) => i + 1), [info.ayas]);

  // A verse counts as read once it has been fully on screen.
  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    let lastA = 0;
    for (const v of viewableItems) {
      if (v.isViewable && typeof v.item === 'number') {
        pending.current.add(globalIndex(s, v.item));
        lastA = Math.max(lastA, v.item);
      }
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const idx = [...pending.current];
      pending.current.clear();
      if (idx.length) markRead(idx, lastA ? { s, a: lastA } : undefined);
    }, 1200);
  }).current;

  const header = useCallback(
    () => (
      <View style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 8 }}>
        <Text style={{ fontFamily: FONTS.arabic, fontSize: 36, lineHeight: 70, color: t.accent }}>{`\u0633\u0648\u0631\u0629 ${info.ar}`}</Text>
        <Text style={{ fontFamily: FONTS.display, fontSize: 26, color: t.ink }}>{info.tr}</Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 2 }}>
          {`${info.en} \u00B7 ${info.type === 'Meccan' ? 'Makki' : 'Madani'} \u00B7 ${info.ayas} verses`}
        </Text>
        {showBasmala(s) && st.showArabic ? (
          <Text style={{ fontFamily: FONTS.arabic, fontSize: 26, lineHeight: 56, color: t.ink, marginTop: 16, writingDirection: 'rtl' }}>{BASMALA}</Text>
        ) : null}
        {st.daysOff ? (
          <View style={[styles.offNote, { backgroundColor: t.wash }]}>
            <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.soft, lineHeight: 19 }}>
              Gentle mode is on. Your streak is resting. Tap {'\u201C'}Aa{'\u201D'} to read the meanings only, if you prefer.
            </Text>
          </View>
        ) : null}
      </View>
    ),
    [info, s, st.daysOff, st.showArabic, t],
  );

  const footer = useCallback(
    () => (
      <View style={{ paddingVertical: 28, alignItems: 'center' }}>
        <Text style={{ fontFamily: FONTS.arabic, fontSize: 22, color: t.goldInk }}>{'\u06DE'}</Text>
        <Text style={{ fontFamily: FONTS.body, color: t.faint, marginTop: 6 }}>{`End of ${info.tr}`}</Text>
      </View>
    ),
    [info.tr, t],
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <TopBar
        title={info.tr}
        sub={`${s} \u00B7 ${arabicNumber(s)}`}
        onBack={onBack}
        right={
          <Pressable accessibilityLabel="Reading options" hitSlop={12} onPress={() => (tap(), setOpts(true))}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>Aa</Text>
          </Pressable>
        }
      />
      <FlatList
        ref={list}
        data={data}
        keyExtractor={(a) => String(a)}
        renderItem={({ item }) => <Verse s={s} a={item} onPress={() => setSheet({ s, a: item })} />}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: inset.bottom + 20 }}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 90, minimumViewTime: 1500 }}
        initialNumToRender={startAyah ? Math.min(info.ayas, startAyah + 6) : 8}
        onLayout={() => {
          if (startAyah && startAyah > 1) {
            setTimeout(() => list.current?.scrollToIndex({ index: startAyah - 1, animated: false, viewOffset: 80 }), 50);
          }
        }}
        onScrollToIndexFailed={(e) => {
          list.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: false });
          setTimeout(() => list.current?.scrollToIndex({ index: e.index, animated: false, viewOffset: 80 }), 300);
        }}
      />
      <VerseSheet target={sheet} onClose={() => setSheet(null)} openPaywall={openPaywall} />
      <ReadingOptions visible={opts} onClose={() => setOpts(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  back: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,12,20,0.35)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth },
  noteInput: { minHeight: 120, borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 16, marginVertical: 14, textAlignVertical: 'top' },
  switch: { width: 46, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  size: { width: 44, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  offNote: { marginTop: 14, padding: 12, borderRadius: 12, alignSelf: 'stretch' },
});
