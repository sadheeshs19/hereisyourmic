import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feedback } from '../components/feedback';
import { Button, Mark, Row, tap, Txt } from '../components/ui';
import { useT } from '../lib/i18n';
import { usePro } from '../lib/pro';
import { byId } from '../lib/questions';
import { useStore } from '../lib/store';
import { useC } from '../lib/theme';

export default function Result() {
  const C = useC();
  const { t, rtl } = useT();
  const { last } = useStore();
  const { isPro } = usePro();
  const { late } = useLocalSearchParams<{ late?: string }>();
  const ins = useSafeAreaInsets();
  const [open, setOpen] = useState<string | null>(null);
  if (!last) return <Redirect href="/" />;
  const ok = last.pct >= 50;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ backgroundColor: C.wine, paddingTop: ins.top + 26, paddingHorizontal: 24, paddingBottom: 28 }}>
          {late ? <Txt color={C.wineDim}>{t.time}</Txt> : null}
          <Txt de w="bold" size={76} color={C.butter} style={{ lineHeight: 90, textAlign: rtl ? 'right' : 'left' }}>{`${last.pct}%`}</Txt>
          <View style={{ height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,.22)', marginVertical: 12, alignItems: rtl ? 'flex-end' : 'flex-start' }}>
            <View style={{ height: 12, borderRadius: 6, backgroundColor: C.butter, width: `${last.pct}%` }} />
            <View style={{ position: 'absolute', left: '50%', top: -5, width: 3, height: 22, borderRadius: 2, backgroundColor: '#fff' }} />
          </View>
          <Txt w="semi" size={21} color={C.onWine}>{ok ? t.pass : t.fail}</Txt>
        </View>
        <View style={{ padding: 22 }}>
          <Txt w="semi" size={22} accessibilityRole="header">{t.review}</Txt>
          {last.answers.map(a => (
            <View key={a.id} style={{ borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 14 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === a.id }} onPress={() => (tap(), setOpen(open === a.id ? null : a.id))}>
                <Row style={{ gap: 12, alignItems: 'flex-start' }}>
                  <Mark ok={a.hits.filter(Boolean).length * 2 >= a.hits.length} />
                  <Txt de w="medium" style={{ flex: 1 }}>{byId(a.id).q}</Txt>
                  <Txt de w="semi">{`${a.hits.filter(Boolean).length}/${a.hits.length}`}</Txt>
                </Row>
              </Pressable>
              {open === a.id ? (
                <View style={{ marginTop: 14, gap: 14 }}>
                  <View>
                    <Txt w="semi" size={15}>{t.yours}</Txt>
                    {a.text.trim() ? <Txt de>{a.text}</Txt> : <Txt color={C.dim}>{t.noAns}</Txt>}
                  </View>
                  <Feedback a={a} />
                </View>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
      <Row style={{ gap: 10, paddingHorizontal: 22, paddingTop: 10, paddingBottom: ins.bottom + 12, borderTopWidth: 1, borderTopColor: C.line }}>
        {isPro ? <Button style={{ flex: 1.4 }} label={t.home} onPress={() => router.replace('/')} /> : <Button style={{ flex: 1.4 }} label={t.see} onPress={() => (router.replace('/'), router.push('/paywall'))} />}
        {isPro ? null : <Button style={{ flex: 1 }} kind="quiet" label={t.home} onPress={() => router.replace('/')} />}
      </Row>
    </View>
  );
}
