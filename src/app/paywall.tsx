import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PoseArt } from '../components/PoseArt';
import { Button, Icon, IconButton, Row, T, tap } from '../components/ui';
import { CATEGORIES, FREE_COUNT, POSES, PRO_COUNT } from '../data/poses';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { C } from '../lib/theme';

const SHOW = POSES.filter(p => !p.free);

export default function Paywall() {
  const { isPro, testMode, state, plans, load, purchase, restore, setTestPro } = usePro();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [pickId, setPickId] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const plan = plans.find(p => p.id === pickId) ?? plans[0];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  useEffect(() => {
    if (isPro) close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro]);

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
  };
  const fw = height < 720 ? 52 : 84;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: inset.top }}>
      <StatusBar style="dark" />
      <IconButton name="close" label="Close" onPress={close} style={{ alignSelf: 'flex-start', marginLeft: 8 }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ backgroundColor: C.film }} contentContainerStyle={{ gap: 6, paddingHorizontal: 12, paddingVertical: 14, minWidth: width }}>
          {SHOW.map(p => (
            <View key={p.id} style={{ backgroundColor: C.sheet, borderRadius: 2, overflow: 'hidden' }}><PoseArt id={p.id} width={fw} stroke={4} /></View>
          ))}
        </ScrollView>
        <View style={{ paddingHorizontal: 24, paddingTop: 22 }}>
          <T k="title" accessibilityRole="header">Get all {POSES.length} poses</T>
          <T color={C.mute} style={{ marginTop: 8 }}>
            Your {FREE_COUNT} free poses stay free. Poselle Pro adds {PRO_COUNT} more: {CATEGORIES.map(c => `${SHOW.filter(p => p.cat === c.id).length} ${c.name.toLowerCase()}`).join(', ')}.
          </T>
          <T color={C.mute} style={{ marginTop: 6 }}>The camera, timer, grid and saved poses never need Pro.</T>

          <View style={{ marginTop: 20, gap: 10 }}>
            {state === 'loading' && !plans.length && <ActivityIndicator color={C.ink} style={{ height: 120 }} />}
            {state === 'unavailable' && !plans.length && (
              <View style={{ gap: 10, paddingVertical: 8 }}>
                <T k="strong">Prices did not load from the App Store.</T>
                <T color={C.mute}>Check your connection and try again. Your free poses still work.</T>
                <Button label="Load prices" onPress={load} />
                {testMode && <Button tone="wax" label="Test build: turn Pro on" onPress={() => setTestPro(true)} />}
              </View>
            )}
            {plans.map(p => {
              const on = p.id === plan?.id;
              return (
                <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { tap(); setPickId(p.id); }} style={[S.plan, on && { borderColor: C.wax }]}>
                  <View style={{ flex: 1 }}>
                    <T k="small" color={C.mute}>{p.title}</T>
                    <T k="head">{p.price} per {p.period}</T>
                    {!!p.trial && <T k="small" color={C.mute}>First {p.trial} free, then {p.price} per {p.period}</T>}
                  </View>
                  {on && <Icon name="ring" color={C.wax} size={28} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(inset.bottom, 10), paddingTop: 8 }}>
        {!!plan && (
          <>
            <Button tone="wax" busy={busy} label={plan.trial ? `Try free for ${plan.trial}` : `Subscribe for ${plan.price} per ${plan.period}`} onPress={buy} />
            <T k="small" color={C.mute} style={{ textAlign: 'center', marginTop: 8 }}>
              {plan.trial ? `After ${plan.trial}, ${plan.price} per ${plan.period}. ` : ''}Renews automatically until you cancel. Cancel at least 24 hours before it renews, in your Apple Account settings.
            </T>
          </>
        )}
        <Row style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link label="Restore" onPress={restore} />
          <Link label="Terms" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <Link label="Privacy" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
          <Link label="Keep using free" onPress={close} />
        </Row>
      </View>
    </View>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
      <T k="small" style={{ textDecorationLine: 'underline' }}>{label}</T>
    </Pressable>
  );
}

const S = StyleSheet.create({
  plan: { flexDirection: 'row', alignItems: 'center', minHeight: 76, backgroundColor: C.sheet, borderRadius: 6, borderWidth: 2, borderColor: C.sheet, paddingHorizontal: 18, paddingVertical: 12 },
});
