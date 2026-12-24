import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton, ProBadge, tap } from '../components/ui';
import { LEGAL, SUPPORT_EMAIL } from '../lib/legal';
import { fmt } from '../lib/nutrition';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { settings, meals, eraseAll } = useStore();
  const { isPro, restore } = usePro();
  const plan = settings.plan;

  const manage = () => Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');

  const clearAll = () =>
    Alert.alert('¿Borrar todo tu diario?', 'Se borrarán de este teléfono todas tus comidas, fotos y pesos.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar todo', style: 'destructive', onPress: eraseAll },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20 }}>
      <IconButton label="Atrás" onPress={() => router.back()}>
        <Back />
      </IconButton>
      <Text style={st.h1}>Ajustes</Text>

      <Text style={st.section}>MI PLAN</Text>
      <View style={st.group}>
        <Row label="Meta diaria" right={<Text style={st.value}>{plan ? `${fmt(plan.kcal)} kcal` : '-'}</Text>} />
        <View style={st.div} />
        <Row label="Rehacer mi plan" onPress={() => router.push('/onboarding')} />
      </View>

      <Text style={st.section}>BOCADO PRO</Text>
      <View style={st.group}>
        {isPro ? (
          <Row label="Gestionar suscripción" right={<ProBadge />} onPress={manage} />
        ) : (
          <Row label="Obtener Bocado Pro" onPress={() => router.push({ pathname: '/paywall', params: { from: 'banner' } })} accent />
        )}
        <View style={st.div} />
        <Row label="Restaurar compras" onPress={() => restore()} />
      </View>

      <Text style={st.section}>TUS DATOS</Text>
      <View style={st.group}>
        <Row label="Cómo se usan tus fotos" onPress={() => router.push('/consent')} />
        <View style={st.div} />
        <Row label={`Borrar mi diario (${meals.length})`} onPress={clearAll} />
      </View>

      <Text style={st.section}>INFORMACIÓN</Text>
      <View style={st.group}>
        <Row label="Cómo calculamos y fuentes" onPress={() => router.push('/sources')} />
        <View style={st.div} />
        <Row label="Política de privacidad" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
        <View style={st.div} />
        <Row label="Términos de uso" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
        {SUPPORT_EMAIL ? (
          <>
            <View style={st.div} />
            <Row label="Escribir a soporte" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
          </>
        ) : null}
      </View>
      <Text style={st.note}>Bocado da estimaciones para orientarte. No sustituye el consejo de un médico o nutricionista.</Text>
      <Text style={st.version}>Bocado {Constants.expoConfig?.version ?? ''}</Text>
    </ScrollView>
  );
}

function Row({ label, onPress, right, accent }: { label: string; onPress?: () => void; right?: React.ReactNode; accent?: boolean }) {
  return (
    <Pressable disabled={!onPress} onPress={() => (tap(), onPress?.())} style={({ pressed }) => [st.row, pressed && onPress && { opacity: 0.6 }]}>
      <Text style={[st.label, accent && { color: C.tomato }]}>{label}</Text>
      {right}
    </Pressable>
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -0.8, marginTop: 14 },
  section: { color: C.faint, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.3, marginTop: 26, marginBottom: 8 },
  group: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 15 },
  label: { color: C.text, fontFamily: F.medium, fontSize: 15 },
  value: { color: C.dim, fontFamily: F.medium, fontSize: 15 },
  div: { height: 1, backgroundColor: C.line, marginLeft: 16 },
  note: { color: C.faint, fontFamily: F.body, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 24, paddingHorizontal: 10 },
  version: { color: C.faint, fontFamily: F.body, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
