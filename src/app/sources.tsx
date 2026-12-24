import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton } from '../components/ui';
import { C, F } from '../lib/theme';

// Where the health figures come from (App Store guideline 1.4.1).
const SOURCES = [
  {
    title: 'Tu meta de calorías',
    body: 'Usamos la ecuación de Mifflin-St Jeor para estimar lo que gastas en reposo y la multiplicamos por tu nivel de actividad. Para bajar de peso restamos 450 kcal al día y para ganar sumamos 300. La meta nunca baja de 1200 kcal (mujeres) o 1500 kcal (hombres).',
    link: 'Mifflin y otros, 1990. American Journal of Clinical Nutrition',
    url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
  },
  {
    title: 'Calorías de cada macro',
    body: 'Contamos 4 kcal por gramo de proteína o carbohidratos y 9 kcal por gramo de grasa.',
    link: 'FAO: Food energy, métodos de análisis y factores de conversión',
    url: 'https://www.fao.org/4/y5022e/y5022e04.htm',
  },
  {
    title: 'Comer con equilibrio',
    body: 'La puntuación de salud y los consejos son una opinión general de la IA sobre el plato, no una medida clínica. Para guiarte, consulta las recomendaciones de la OMS.',
    link: 'OMS: Alimentación saludable',
    url: 'https://www.who.int/es/news-room/fact-sheets/detail/healthy-diet',
  },
];

export default function Sources() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20 }}>
      <IconButton label="Atrás" onPress={() => router.back()}>
        <Back />
      </IconButton>
      <Text style={st.h1}>Cómo calculamos</Text>
      {SOURCES.map(s => (
        <View key={s.url} style={st.card}>
          <Text style={st.title}>{s.title}</Text>
          <Text style={st.body}>{s.body}</Text>
          <Pressable accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(s.url)} hitSlop={8}>
            <Text style={st.link}>{s.link}</Text>
          </Pressable>
        </View>
      ))}
      <Text style={st.body}>Las calorías de tus fotos son estimaciones hechas con IA y pueden no ser exactas. Consulta a un médico o nutricionista antes de cambiar tu alimentación.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -0.8, marginTop: 14, marginBottom: 14 },
  card: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 16, marginBottom: 12 },
  title: { color: C.text, fontFamily: F.semi, fontSize: 16, marginBottom: 4 },
  body: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20 },
  link: { color: C.tomatoDeep, fontFamily: F.semi, fontSize: 14, lineHeight: 20, marginTop: 10 },
});
