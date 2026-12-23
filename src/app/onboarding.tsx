import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DatePick, iso } from '../components/date';
import { Scene } from '../components/scene';
import { Button, LinkBtn, Mark, Row, tap, Txt } from '../components/ui';
import { LANGS, useT } from '../lib/i18n';
import { daysTo, useStore } from '../lib/store';
import { useC } from '../lib/theme';

export default function Onboarding() {
  const C = useC();
  const { t, lang } = useT();
  const { update } = useStore();
  const ins = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 30 * 864e5);
    return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
  });
  const [warn, setWarn] = useState(false);
  const go = (exam: string | null) => {
    update({ exam });
    setStep(2);
  };
  const finish = () => {
    update({ onboarded: true });
    router.replace('/');
    router.push('/session?mode=free');
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={{ backgroundColor: C.wine, paddingTop: ins.top + 14 }}>
        <Row style={{ paddingHorizontal: 24, gap: 8 }}>
          <Txt de w="bold" size={20} color={C.onWine}>Sprechprobe</Txt>
          <View style={{ backgroundColor: C.butter, borderRadius: 8, paddingHorizontal: 8 }}><Txt de w="bold" size={18} color={C.onButter}>34a</Txt></View>
        </Row>
        <View style={{ backgroundColor: C.soft, marginTop: 16 }}><Scene /></View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
        <Txt w="semi" size={27} accessibilityRole="header">{[t.o1, t.o2, t.o3][step]}</Txt>
        {step < 2 ? <Txt color={C.dim}>{[t.o1b, t.o2b][step]}</Txt> : null}
        {step === 0
          ? LANGS.map(l => (
              <Pressable key={l.id} accessibilityRole="radio" accessibilityState={{ checked: l.id === lang }} onPress={() => (tap(), update({ lang: l.id }))} style={{ minHeight: 56, borderRadius: 16, borderWidth: 2, borderColor: l.id === lang ? C.act : C.line, backgroundColor: l.id === lang ? C.soft : C.bg, justifyContent: 'center', paddingHorizontal: 18 }}>
                <Txt w="semi" size={18}>{l.name}</Txt>
              </Pressable>
            ))
          : null}
        {step === 1 ? (
          <View style={{ marginTop: 8, gap: 8 }}>
            <DatePick value={date} onChange={d => (setDate(d), setWarn(false))} />
            {warn ? <Txt color={C.bad} accessibilityRole="alert">{t.badDate}</Txt> : null}
          </View>
        ) : null}
        {step === 2 ? [t.o3a, t.o3b, t.o3c].map(x => <Row key={x} style={{ gap: 12, marginTop: 6, alignItems: 'flex-start' }}><Mark ok /><Txt size={17} style={{ flex: 1 }}>{x}</Txt></Row>) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: ins.bottom + 14, gap: 4 }}>
        <Button label={step === 2 ? t.start : t.next} onPress={() => (step === 0 ? setStep(1) : step === 1 ? (daysTo(date) < 0 ? setWarn(true) : go(date)) : finish())} />
        {step === 1 ? <View style={{ alignItems: 'center' }}><LinkBtn label={t.noDate} onPress={() => go(null)} /></View> : null}
      </View>
    </View>
  );
}
