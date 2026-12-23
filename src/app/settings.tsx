import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DatePick, iso, showDate } from '../components/date';
import { Button, Cross, IconBtn, LinkBtn, Row, tap, Txt } from '../components/ui';
import { LANGS, useT } from '../lib/i18n';
import { LEGAL } from '../lib/legal';
import { usePro } from '../lib/pro';
import { API_URL } from '../lib/score';
import { daysTo, useStore } from '../lib/store';
import { useC } from '../lib/theme';

export default function Settings() {
  const C = useC();
  const { t, lang } = useT();
  const { exam, ai, update, reset } = useStore();
  const { isPro, restore } = usePro();
  const ins = useSafeAreaInsets();
  const [edit, setEdit] = useState(!exam);
  const [date, setDate] = useState(() => {
    if (exam && daysTo(exam) >= 0) return exam;
    const d = new Date(Date.now() + 30 * 864e5);
    return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
  });
  const [warn, setWarn] = useState(false);
  const block = { borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 18, gap: 10 } as const;
  const wipe = () => Alert.alert(t.reset, t.resetB, [{ text: t.cancel, style: 'cancel' }, { text: t.del, style: 'destructive', onPress: reset }]);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="auto" />
      <Row style={{ paddingTop: ins.top + 6, paddingHorizontal: 12, justifyContent: 'space-between' }}>
        <View style={{ paddingHorizontal: 8 }}><Txt w="semi" size={26} accessibilityRole="header">{t.settings}</Txt></View>
        <IconBtn label={t.close} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}><Cross color={C.text} /></IconBtn>
      </Row>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: ins.bottom + 30 }}>
        <View style={block}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt w="semi" size={17}>{t.examDate}</Txt>
            {exam && !edit ? <LinkBtn label={t.change} onPress={() => setEdit(true)} /> : null}
          </Row>
          {edit ? (
            <>
              <DatePick value={date} onChange={d => (setDate(d), setWarn(false))} />
              {warn ? <Txt color={C.bad} accessibilityRole="alert">{t.badDate}</Txt> : null}
              <Button label={t.done} onPress={() => (daysTo(date) < 0 ? setWarn(true) : (update({ exam: date }), setEdit(false)))} />
            </>
          ) : exam ? <Txt de w="bold" size={24}>{showDate(exam)}</Txt> : null}
        </View>
        <View style={block}>
          <Txt w="semi" size={17}>{t.language}</Txt>
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {LANGS.map(l => (
              <Pressable key={l.id} accessibilityRole="radio" accessibilityState={{ checked: l.id === lang }} onPress={() => (tap(), update({ lang: l.id }))} style={{ minHeight: 46, justifyContent: 'center', borderRadius: 14, paddingHorizontal: 16, backgroundColor: l.id === lang ? C.act : C.soft }}>
                <Txt w="semi" color={l.id === lang ? C.onAct : C.text}>{l.name}</Txt>
              </Pressable>
            ))}
          </Row>
        </View>
        <View style={block}>
          <Txt w="semi" size={17}>{t.full}</Txt>
          <Txt color={C.dim}>{isPro ? t.active : t.inactive}</Txt>
          {isPro ? null : <Row style={{ gap: 22, flexWrap: 'wrap' }}><LinkBtn label={t.see} onPress={() => router.push('/paywall')} /><LinkBtn label={t.restore} onPress={() => restore(t)} /></Row>}
        </View>
        {API_URL && isPro ? (
          <View style={block}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt w="semi" size={17}>{t.aiT}</Txt>
              <Switch accessibilityLabel={t.aiT} value={ai} onValueChange={v => update({ ai: v })} trackColor={{ true: C.act, false: C.line }} />
            </Row>
            <Txt size={15} color={C.dim}>{t.aiB}</Txt>
          </View>
        ) : null}
        <View style={[block, { gap: 0 }]}>
          <LinkBtn label={t.help} onPress={() => Linking.openURL(`mailto:${LEGAL.support}?subject=Sprechprobe%2034a`).catch(() => Alert.alert(LEGAL.support))} />
          <LinkBtn label={t.privacy} onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
          <LinkBtn label={t.terms} onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <LinkBtn label={t.reset} color={C.bad} onPress={wipe} />
        </View>
        <Txt size={14} color={C.dim} style={{ marginTop: 18 }}>{t.foot}</Txt>
      </ScrollView>
    </View>
  );
}
