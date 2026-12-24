import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close, Mark } from '../components/icons';
import { GhostButton, PrimaryButton, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { C, F } from '../lib/theme';

const PERKS = [
  ['Hasta 30 análisis al día', 'Todas tus comidas del día, con foto o con palabras. Hasta 10 al día durante la prueba gratis.'],
  ['Comida de aquí', 'Reconoce tacos, arepas, paella, empanadas y la comida de casa.'],
  ['Corrige con tus palabras', 'Escribe "eran 4 y con queso" y Bocado vuelve a calcular.'],
  ['Tu progreso', 'Peso, racha y semanas en una sola vista.'],
];

const HEADLINES: Record<string, string> = {
  limit: 'Ya usaste tus 3 análisis gratis. ¿Seguimos?',
  onboarding: 'Tu plan está listo. Cúmplelo sin contar a mano.',
  banner: 'Cuenta calorías sin esfuerzo.',
};

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from = 'banner' } = useLocalSearchParams<{ from?: string }>();
  const { plans, plansState, reloadPlans, purchase, restore, isPro, testMode } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (isPro) router.back();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const cta = plan?.trial ? `Probar ${plan.trial}` : 'Continuar';
  const sub = !plan ? undefined : plan.trial ? `Después ${plan.price}. Se renueva sola.` : `${plan.price}. Se renueva sola.`;

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
    // Closing happens in the isPro effect above.
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={['#FBD9CB', C.bg]} style={[StyleSheet.absoluteFill, { height: 420 }]} />
      <View style={[st.close, { top: insets.top + 8 }]}>
        <Pressable accessibilityLabel="Cerrar" hitSlop={14} onPress={() => (tap(), router.back())} style={st.closeBtn}>
          <Close size={13} color={C.dim} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 46, paddingHorizontal: 24, paddingBottom: 30 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Mark size={24} />
          <Text style={st.brand}>Bocado Pro</Text>
        </View>
        <Text style={st.h1}>{HEADLINES[from] ?? HEADLINES.banner}</Text>
        <View style={{ marginTop: 22, gap: 16 }}>
          {PERKS.map(([t, d]) => (
            <View key={t} style={st.perk}>
              <View style={st.tick}>
                <View style={st.tickMark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.perkTitle}>{t}</Text>
                <Text style={st.perkBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 28, gap: 10 }}>
          {plansState === 'loading' ? <ActivityIndicator color={C.tomato} style={{ marginVertical: 30 }} /> : null}
          {plansState === 'failed' ? (
            <View style={st.failed}>
              <Text style={st.perkBody}>No pudimos cargar los precios. Revisa tu internet.</Text>
              <GhostButton label="Intentar de nuevo" onPress={reloadPlans} textStyle={{ color: C.tomato }} />
            </View>
          ) : null}
          {plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable key={p.id} onPress={() => (tap(), setSel(p.id))} style={[st.plan, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>{p.title}</Text>
                  <Text style={st.planPrice}>{p.price}</Text>
                </View>
                {p.perWeek ? <Text style={st.perWeek}>{p.perWeek}</Text> : null}
                {p.id === 'annual' ? (
                  <View style={st.save}>
                    <Text style={st.saveText}>{p.trial ? p.trial.toUpperCase() : 'MEJOR PRECIO'}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 10 }]}>
        {plan ? <PrimaryButton label={cta} sub={sub} onPress={() => !busy && buy()} loading={busy} /> : null}
        {testMode ? <Text style={st.test}>Versión de prueba: esto activa Pro en este teléfono sin pagar.</Text> : null}
        <View style={st.links}>
          <Pressable onPress={() => restore()} hitSlop={8}>
            <Text style={st.link}>Restaurar compras</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} hitSlop={8}>
            <Text style={st.link}>Términos</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8}>
            <Text style={st.link}>Privacidad</Text>
          </Pressable>
        </View>
        <Text style={st.fine}>
          {Platform.OS !== 'android'
            ? 'El pago se carga a tu cuenta de Apple. Si hay prueba gratis, el cobro empieza cuando termina. La suscripción se renueva sola salvo que la canceles al menos 24 horas antes de que termine el periodo, en los ajustes de tu cuenta del App Store.'
            : 'La suscripción se renueva sola hasta que la canceles en Suscripciones de Google Play.'}
        </Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  close: { position: 'absolute', right: 18, zIndex: 5 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(35,27,21,0.07)', alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.tomato, fontFamily: F.semi, fontSize: 15, letterSpacing: 0.4 },
  h1: { color: C.text, fontFamily: F.display, fontSize: 34, lineHeight: 38, letterSpacing: -1, marginTop: 14 },
  perk: { flexDirection: 'row', gap: 14 },
  tick: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(228,87,46,0.14)', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tickMark: { width: 11, height: 6, borderLeftWidth: 2.2, borderBottomWidth: 2.2, borderColor: C.tomato, transform: [{ rotate: '-45deg' }, { translateY: -1 }] },
  perkTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  perkBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  planOn: { borderColor: C.tomato, backgroundColor: '#FFF3EE' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.tomato },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.tomato },
  planTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  planPrice: { color: C.text, fontFamily: F.heading, fontSize: 18, marginTop: 2 },
  failed: { alignItems: 'center', gap: 4, paddingVertical: 16 },
  perWeek: { color: C.dim, fontFamily: F.medium, fontSize: 12 },
  save: { position: 'absolute', right: 14, top: -10, backgroundColor: C.tomato, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { color: '#FFFFFF', fontFamily: F.semi, fontSize: 10, letterSpacing: 0.8 },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.bg },
  test: { color: C.tomato, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 },
  link: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  sep: { color: C.faint },
  fine: { color: C.dim, fontFamily: F.body, fontSize: 11, lineHeight: 15, textAlign: 'center', marginTop: 8 },
});
