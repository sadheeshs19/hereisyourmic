import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compare } from '../components/compare';
import { Check, Close } from '../components/icons';
import { RoomArt } from '../components/roomart';
import { Button, IconButton, T, tap } from '../components/ui';
import { styleOf } from '../lib/catalog';
import { LINKS } from '../lib/config';
import { Plan, usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const PERKS = ['Unlimited AI redesigns*', 'High-resolution images, about 3 megapixels', 'Every room and every style'];

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { settings } = useStore();
  const { plans, status, isPro, purchase, restore, reload } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (isPro) router.back();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ height: 230 + insets.top }}>
          <Compare radius={0} before={<RoomArt look="before" />} after={<RoomArt look={settings.style} />} afterLabel={styleOf(settings.style).name} />
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <Text accessibilityRole="header" style={[T.h1, { marginTop: 20 }]}>
            {from === 'limit' ? 'That was your free redesign. Want more?' : 'Try every look before you buy a thing'}
          </Text>
          <View style={{ gap: 9, marginTop: 14 }}>
            {PERKS.map(p => (
              <View key={p} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Check size={18} color={C.pine} />
                <Text style={[T.body, { color: C.text, flex: 1 }]}>{p}</Text>
              </View>
            ))}
          </View>

          {status === 'loading' ? <ActivityIndicator color={C.pine} style={{ marginVertical: 50 }} /> : null}
          {status === 'unavailable' ? (
            <View style={st.none}>
              <Text style={T.h2}>Prices didn’t load</Text>
              <Text style={[T.body, { marginTop: 4 }]}>We couldn’t reach the App Store, so nothing can be bought right now.</Text>
              <Button kind="quiet" label="Try again" onPress={reload} style={{ marginTop: 14 }} />
            </View>
          ) : null}
          {status === 'ready' ? (
            <View style={{ gap: 10, marginTop: 20 }}>
              {plans.map(p => {
                const on = p.id === plan?.id;
                return (
                  <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => (tap(), setSel(p.id))} style={[st.plan, on && { borderColor: C.pine }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={st.planTitle}>{p.title}</Text>
                      {p.trial ? <Text style={T.small}>First {p.trial} free</Text> : null}
                    </View>
                    <Text style={st.price}>
                      {p.price}
                      <Text style={st.per}> / {p.period}</Text>
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          <Text style={[T.small, { marginTop: 14 }]}>*Fair use: up to 30 redesigns a day and 300 a month, or 10 a day during a free trial.</Text>
        </View>
      </ScrollView>

      <View style={[st.foot, { paddingBottom: insets.bottom + 8 }]}>
        {plan && status === 'ready' ? (
          <>
            <Button label={plan.trial ? 'Start free trial' : 'Subscribe'} sub={plan.trial ? `${plan.trial} free, then ${plan.price} / ${plan.period}` : `${plan.price} / ${plan.period}`} loading={busy} onPress={buy} />
            <Text style={[T.small, { textAlign: 'center', marginTop: 8 }]}>
              Renews automatically until you cancel. Cancel in your Apple Account settings at least 24 hours before {plan.trial ? 'the trial' : 'the period'} ends.
            </Text>
          </>
        ) : null}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 22, paddingVertical: 8 }}>
          {[
            ['Restore', () => void restore()],
            ['Terms', () => void WebBrowser.openBrowserAsync(LINKS.terms)],
            ['Privacy', () => void WebBrowser.openBrowserAsync(LINKS.privacy)],
          ].map(([l, f]) => (
            <Pressable key={l as string} accessibilityRole="button" hitSlop={12} onPress={f as () => void}>
              <Text style={T.link}>{l as string}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <IconButton label="Close" onPress={() => router.back()} style={{ position: 'absolute', top: insets.top + 8, right: 16 }}>
        <Close />
      </IconButton>
    </View>
  );
}

const st = StyleSheet.create({
  none: { marginTop: 22, padding: 18, borderRadius: 12, backgroundColor: C.surface },
  plan: { flexDirection: 'row', alignItems: 'center', minHeight: 66, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: C.surface, borderWidth: 2, borderColor: C.surface },
  planTitle: { fontFamily: F.semi, fontSize: 17, color: C.text },
  price: { fontFamily: F.display, fontSize: 22, color: C.text },
  per: { fontFamily: F.medium, fontSize: 14, color: C.dim },
  foot: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
