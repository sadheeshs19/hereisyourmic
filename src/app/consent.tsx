import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GhostButton, PrimaryButton } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

// Asked once, before the first photo leaves the phone (App Store guideline 5.1.2).
const POINTS = [
  ['Qué se envía', 'La foto de tu comida o lo que escribas, tu país y un identificador aleatorio. No enviamos tu nombre, tu peso ni tus metas.'],
  ['Quién la analiza', 'Claude, la IA de Anthropic, mira la foto y estima el plato, las porciones, las calorías y los macros.'],
  ['Qué guardamos', 'Bocado no guarda tus fotos en sus servidores. Se borran en cuanto termina el análisis. Anthropic puede conservar los datos por un tiempo limitado, normalmente hasta 30 días. Tu diario vive en este teléfono.'],
  ['Solo para tu análisis', 'Tus fotos no se usan para entrenar ninguna IA ni se venden.'],
];

export default function Consent() {
  const insets = useSafeAreaInsets();
  const { updateSettings, settings } = useStore();

  const agree = () => {
    updateSettings({ aiConsent: true });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 34 }}>
        <Text style={st.kicker}>ANTES DE TU PRIMERA FOTO</Text>
        <Text style={st.h1}>Tu foto, tu decisión.</Text>
        <Text style={st.lede}>Para calcular las calorías, Bocado envía la foto de tu comida a un servicio de IA. Esto es exactamente lo que pasa.</Text>
        <View style={{ gap: 16, marginTop: 22 }}>
          {POINTS.map(([t, d]) => (
            <View key={t} style={st.point}>
              <View style={st.dot} />
              <View style={{ flex: 1 }}>
                <Text style={st.pTitle}>{t}</Text>
                <Text style={st.pBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={st.note}>Las cifras son estimaciones para orientarte, no un consejo médico.</Text>
        <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8} style={{ marginTop: 18 }}>
          <Text style={st.link}>Leer la política de privacidad</Text>
        </Pressable>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12 }}>
        {settings.aiConsent ? (
          <PrimaryButton label="Entendido" onPress={() => router.back()} />
        ) : (
          <>
            <PrimaryButton label="Permitir y continuar" onPress={agree} />
            <GhostButton label="Ahora no" onPress={() => router.back()} style={{ marginTop: 4 }} />
          </>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  kicker: { color: C.tomato, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4 },
  h1: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -0.8, marginTop: 8 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginTop: 10 },
  point: { flexDirection: 'row', gap: 14 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.tomato, marginTop: 6 },
  pTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  pBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 2 },
  note: { color: C.faint, fontFamily: F.body, fontSize: 13, lineHeight: 18, marginTop: 22 },
  link: { color: C.tomato, fontFamily: F.semi, fontSize: 14 },
});
