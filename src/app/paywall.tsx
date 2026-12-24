import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Scene } from '../components/scene';
import { Button, Cross, IconBtn, LinkBtn, Mark, Row, Txt } from '../components/ui';
import { useT } from '../lib/i18n';
import { LEGAL } from '../lib/legal';
import { usePro } from '../lib/pro';
import { useC } from '../lib/theme';

export default function Paywall() {
  const C = useC();
  const { t } = useT();
  const { isPro, testMode, price, loadPrice, purchase, restore } = usePro();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!price);
  const ins = useSafeAreaInsets();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  useEffect(() => {
    if (isPro) close();
  }, [isPro]);
  const load = async () => {
    setLoading(true);
    await loadPrice();
    setLoading(false);
  };
  useEffect(() => {
    if (!price) load();
  }, []);
  const run = async (f: () => Promise<boolean>) => {
    setBusy(true);
    await f();
    setBusy(false);
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={{ backgroundColor: C.soft, paddingTop: ins.top + 4 }}>
          <Row style={{ paddingHorizontal: 12 }}><IconBtn label={t.close} onPress={close}><Cross color={C.text} /></IconBtn></Row>
          <Scene />
        </View>
        <View style={{ padding: 24, gap: 16 }}>
          <Txt w="semi" size={29} accessibilityRole="header">{t.pw}</Txt>
          {[t.p1, t.p2, t.p3, t.p4].map(x => <Row key={x} style={{ gap: 12, alignItems: 'flex-start' }}><Mark ok /><Txt size={17} style={{ flex: 1 }}>{x}</Txt></Row>)}
        </View>
      </ScrollView>
      <View style={{ backgroundColor: C.wine, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 24, paddingTop: 20, paddingBottom: ins.bottom + 8 }}>
        <Row style={{ justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          {price ? <Txt de w="bold" size={36} color={C.onWine}>{price}</Txt> : loading ? null : <Txt size={15} color={C.onWine} accessibilityRole="alert" style={{ flexShrink: 1 }}>{t.noPrice}</Txt>}
          <Txt size={15} color={C.wineDim} style={{ flexShrink: 1 }}>{t.once}</Txt>
        </Row>
        <Button kind="butter" label={price ? t.buy : t.retry} busy={busy || (!price && loading)} onPress={() => (price ? run(() => purchase(t)) : load())} style={{ marginTop: 12 }} />
        {testMode ? <Txt size={13} color={C.wineDim} style={{ textAlign: 'center', marginTop: 6 }}>{t.test}</Txt> : null}
        <Row style={{ justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
          <LinkBtn label={t.restore} color={C.onWine} onPress={() => run(() => restore(t))} />
          <LinkBtn label={t.terms} color={C.onWine} onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <LinkBtn label={t.privacy} color={C.onWine} onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
        </Row>
      </View>
    </View>
  );
}
