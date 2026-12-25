import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Scene } from '../components/scene';
import { Button, Chevron, Gear, IconBtn, Lock, Row, tap, Txt } from '../components/ui';
import { fill, useT } from '../lib/i18n';
import { usePro } from '../lib/pro';
import { FREE, MAIN, TOPICS } from '../lib/questions';
import { daysTo, unpractised, useStore } from '../lib/store';
import { useC } from '../lib/theme';

export default function Home() {
  const C = useC();
  const { t, lang } = useT();
  const { onboarded, exam, best, mocks } = useStore();
  const { isPro } = usePro();
  const ins = useSafeAreaInsets();
  if (!onboarded) return <Redirect href="/onboarding" />;
  const left = exam ? daysTo(exam) : null;
  const todo = unpractised(best);
  const freeDone = FREE.every(q => best[q.id] !== undefined);
  const mockFirst = isPro || freeDone;
  const openMock = () => router.push(isPro ? '/session?mode=mock' : '/paywall');
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: ins.bottom + 32 }} bounces={false}>
        <View style={{ backgroundColor: C.wine, paddingTop: ins.top + 6, paddingHorizontal: 20, paddingBottom: 26 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row style={{ gap: 8 }}>
              <Txt de w="bold" size={20} color={C.onWine}>Sprechprobe</Txt>
              <View style={{ backgroundColor: C.butter, borderRadius: 8, paddingHorizontal: 8 }}><Txt de w="bold" size={18} color={C.onButter}>34a</Txt></View>
            </Row>
            <IconBtn label={t.settings} onPress={() => router.push('/settings')}><Gear color={C.onWine} /></IconBtn>
          </Row>
          {left !== null && left > 0 ? (
            <Row style={{ gap: 14, marginTop: 14 }}>
              <Txt de w="bold" size={58} color={C.butter} style={{ lineHeight: 66 }}>{left}</Txt>
              <View style={{ flex: 1 }}>
                <Txt w="semi" size={19} color={C.onWine}>{t.daysLeft}</Txt>
                <Txt size={15} color={C.wineDim}>{todo ? fill(t.plan, { n: Math.ceil(todo / left) }) : t.planDone}</Txt>
              </View>
            </Row>
          ) : (
            <View style={{ marginTop: 14 }}>
              <Txt w="semi" size={21} color={C.onWine}>{left === null ? '' : left === 0 ? t.today : t.past}</Txt>
              {left !== 0 ? <LinkBtnLight label={t.setDate} color={C.butter} /> : null}
            </View>
          )}
          <View style={{ backgroundColor: C.card, borderRadius: 24, overflow: 'hidden', marginTop: 18 }}>
            <View style={{ backgroundColor: C.soft }}><Scene /></View>
            <View style={{ padding: 18, gap: 4 }}>
              <Row style={{ gap: 10 }}>
                <Txt w="semi" size={22} style={{ flexShrink: 1 }}>{mockFirst ? t.mock : t.free}</Txt>
                {!mockFirst ? <View style={{ backgroundColor: C.butter, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 1 }}><Txt w="semi" size={14} color={C.onButter}>{t.freeTag}</Txt></View> : null}
              </Row>
              <Txt color={C.dim}>{mockFirst ? t.mockB : t.freeB}</Txt>
              {mockFirst && mocks[0] ? <Txt size={15}>{`${t.last}: `}<Txt de w="semi" size={15}>{`${mocks[0].pct}%`}</Txt></Txt> : null}
              <Button label={t.begin} style={{ marginTop: 12 }} onPress={mockFirst ? openMock : () => router.push('/session?mode=free')} />
            </View>
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 24 }}>
          {mockFirst ? <Item title={t.free} sub={t.freeB} onPress={() => router.push('/session?mode=free')} /> : <Item title={t.mock} sub={t.mockB} locked onPress={openMock} />}
          <Txt w="semi" size={22} style={{ marginTop: 22, marginBottom: 4 }} accessibilityRole="header">{t.topics}</Txt>
          {TOPICS.map(x => {
            const qs = MAIN.filter(q => q.t === x.id);
            const a = qs.filter(q => best[q.id] !== undefined).length;
            return <Item key={x.id} title={x[lang]} de={lang !== 'de' ? x.de : undefined} sub={fill(t.practised, { a, b: qs.length })} part={a / qs.length} locked={!isPro} onPress={() => router.push(isPro ? `/session?mode=topic&topic=${x.id}` : '/paywall')} />;
          })}
        </View>
      </ScrollView>
      {/* Keeps the white clock readable when the list scrolls under it. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ins.top, backgroundColor: C.wine }} />
    </View>
  );
}
function LinkBtnLight({ label, color }: { label: string; color: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => (tap(), router.push('/settings'))} style={{ minHeight: 44, justifyContent: 'center' }}>
      <Txt w="semi" size={17} color={color} style={{ textDecorationLine: 'underline' }}>{label}</Txt>
    </Pressable>
  );
}
function Item({ title, de, sub, part, locked, onPress }: { title: string; de?: string; sub: string; part?: number; locked?: boolean; onPress: () => void }) {
  const C = useC();
  const { rtl } = useT();
  return (
    <Pressable accessibilityRole="button" onPress={() => (tap(), onPress())} style={({ pressed }) => ({ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line, opacity: pressed ? 0.6 : 1 })}>
      <Row style={{ gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt w="semi" size={17}>{title}</Txt>
          {de ? <Txt de size={14} color={C.dim} style={{ textAlign: rtl ? 'right' : 'left' }}>{de}</Txt> : null}
          <Txt size={14} color={C.dim}>{sub}</Txt>
        </View>
        {locked ? <Lock color={C.dim} /> : <Chevron color={C.dim} />}
      </Row>
      {part ? <View style={{ height: 6, borderRadius: 3, backgroundColor: C.soft, marginTop: 8, alignItems: rtl ? 'flex-end' : 'flex-start' }}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.act, width: `${part * 100}%` }} /></View> : null}
    </Pressable>
  );
}
