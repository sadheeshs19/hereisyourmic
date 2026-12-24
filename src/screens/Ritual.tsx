import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Star } from '../art';
import { DAILY, EVENING_DUAS, EVENING_PROMPTS, MORNING_DUAS, MORNING_PROMPTS, pick } from '../data/content';
import { arabic, english, globalIndex, HAS_ENGLISH, refLabel, verses, type Ref } from '../data/quran';
import { usePurchases } from '../purchases';
import { dayKey, useStore } from '../store';
import { CREAM, FONTS, SKY_GOLD } from '../theme';
import { Button, tap, useTheme } from '../ui';
import { canWrite } from './Journal';

function Words({ r }: { r: Ref }) {
  const { s } = useStore();
  const v = verses(r);
  return (
    <>
      {s.showArabic || !HAS_ENGLISH ? (
        <Text style={{ fontFamily: FONTS.arabic, fontSize: 28, lineHeight: 62, color: CREAM, textAlign: 'center', writingDirection: 'rtl' }}>{v.map((x) => arabic(x.s, x.a)).join(' \u06DD ')}</Text>
      ) : null}
      {HAS_ENGLISH ? <Text style={{ fontFamily: FONTS.verse, fontSize: 21, lineHeight: 31, color: CREAM, textAlign: 'center', marginTop: 16 }}>{v.map((x) => english(x.s, x.a)).join(' ')}</Text> : null}
      <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: SKY_GOLD, textAlign: 'center', marginTop: 16 }}>{refLabel(r)}</Text>
    </>
  );
}

// Three slow steps under the morning or evening sky: a verse, a dua, a line of her own.
export function Ritual({ part, onBack, openPaywall }: { part: 'm' | 'e'; onBack: () => void; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, markRead, markRitual, saveEntry } = useStore();
  const { isPremium } = usePurchases();
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const day = dayKey();
  const morning = part === 'm';
  const verse = pick(DAILY, day);
  const dua = pick(morning ? MORNING_DUAS : EVENING_DUAS, day);
  const prompt = pick(morning ? MORNING_PROMPTS : EVENING_PROMPTS, day);
  const room = canWrite(s.journal.length, isPremium);

  const finish = () => {
    if (text.trim()) saveEntry({ prompt, text });
    markRitual(part);
    onBack();
  };
  const next = () => {
    if (step === 0) markRead(verses(verse).map((v) => globalIndex(v.s, v.a)));
    setStep(step + 1);
  };
  const titles = morning ? ['Begin with a verse', 'Ask', 'Set an intention'] : ['Return to a verse', 'Ask', 'Put the day down'];

  return (
    <LinearGradient colors={t.sky[morning ? 'morning' : 'night']} locations={[0, 0.7, 1]} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, paddingTop: inset.top + 10, paddingBottom: inset.bottom + 14, paddingHorizontal: 24 }}>
        <View style={styles.top}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={14} onPress={onBack} style={styles.x}>
            <Icon name="close" size={22} color={CREAM} />
          </Pressable>
          <View accessible accessibilityLabel={`Step ${step + 1} of 3`} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ opacity: i <= step ? 1 : 0.35 }}>
                <Star size={i === step ? 16 : 11} color={SKY_GOLD} />
              </View>
            ))}
          </View>
          <View style={styles.x} />
        </View>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text accessibilityRole="header" style={styles.title}>{titles[step]}</Text>
          {step === 0 ? <Words r={verse} /> : null}
          {step === 1 ? (
            <>
              <Text style={styles.who}>{dua.who}</Text>
              <Words r={dua.ref} />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <Text style={[styles.who, { fontSize: 22, lineHeight: 30 }]}>{prompt}</Text>
              {room ? (
                <TextInput
                  multiline
                  value={text}
                  onChangeText={setText}
                  accessibilityLabel={prompt}
                  placeholder="A line is enough. Only you will see it."
                  placeholderTextColor="rgba(253,246,234,0.75)"
                  style={styles.input}
                />
              ) : (
                <Pressable accessibilityRole="button" onPress={() => (tap(), openPaywall('Keep every reflection'))} style={styles.input}>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 16, lineHeight: 23, color: CREAM }}>
                    Hold the answer in your heart, or keep writing with Premium. Your saved reflections are always yours to read and edit.
                  </Text>
                </Pressable>
              )}
            </>
          ) : null}
        </ScrollView>
        <Button kind="cream" title={step < 2 ? 'Next' : text.trim() ? 'Save and finish' : 'Finish'} onPress={step < 2 ? next : finish} />
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  x: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FONTS.display, fontSize: 28, lineHeight: 36, color: CREAM, textAlign: 'center', marginBottom: 18 },
  who: { fontFamily: FONTS.verseItalic, fontSize: 19, color: CREAM, textAlign: 'center', marginTop: -8, marginBottom: 16 },
  input: { minHeight: 150, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(235,203,146,0.6)', backgroundColor: 'rgba(33,12,32,0.35)', padding: 18, fontSize: 18, lineHeight: 26, color: CREAM, fontFamily: FONTS.verse, textAlignVertical: 'top' },
});
