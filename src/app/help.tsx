import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, T, tap } from '../components/ui';
import { C, F, shadow } from '../lib/theme';

type Line = { name: string; number: string; dial: string; note: string };

const REGIONS: { region: string; lines: Line[] }[] = [
  {
    region: 'United States',
    lines: [{ name: 'SAMHSA National Helpline', number: '1-800-662-4357', dial: '18006624357', note: 'Free, confidential, 24 hours a day, every day. English and Spanish.' }],
  },
  {
    region: 'United Kingdom',
    lines: [
      { name: 'Drinkline (England and Wales)', number: '0300 123 1110', dial: '03001231110', note: 'Free. Weekdays 9am to 8pm, weekends 11am to 4pm.' },
      { name: 'Drinkline Scotland', number: '0800 7314 314', dial: '08007314314', note: 'Free alcohol helpline for Scotland.' },
      { name: 'Samaritans', number: '116 123', dial: '116123', note: 'Free, 24 hours, for anyone who is struggling.' },
    ],
  },
  {
    region: 'Australia',
    lines: [{ name: 'National Alcohol and Other Drug Hotline', number: '1800 250 015', dial: '1800250015', note: 'Free and confidential, 24 hours a day.' }],
  },
];

export default function Help() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Get support" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
        <Text style={T.h2}>You don’t have to do this alone.</Text>
        <Text style={[T.dim, { marginTop: 8 }]}>Talking to someone can make a big difference. These services are free and won’t judge you.</Text>

        <View style={st.urgent}>
          <Text style={[T.h3, { color: C.text }]}>If you feel very unwell or unsafe</Text>
          <Text style={[T.body, { marginTop: 6 }]}>Call your local emergency number now: 911 in the US, 999 in the UK, 000 in Australia, or 112 in much of Europe.</Text>
        </View>

        <View style={st.note}>
          <Text style={[T.h3]}>Before you cut down</Text>
          <Text style={[T.body, { marginTop: 6 }]}>
            If you drink heavily most days, stopping suddenly can be dangerous. If you get shaky, sweaty, anxious or unwell when you don’t drink, please speak to a doctor first. They can help you cut down safely.
          </Text>
        </View>

        {REGIONS.map(r => (
          <View key={r.region} style={{ marginTop: 22 }}>
            <Text style={[T.label, { marginBottom: 10 }]}>{r.region}</Text>
            {r.lines.map(l => (
              <Pressable
                key={l.name}
                accessibilityRole="button"
                accessibilityLabel={`Call ${l.name}`}
                onPress={() => {
                  tap();
                  Linking.openURL(`tel:${l.dial}`).catch(() => {});
                }}
                style={({ pressed }) => [st.line, pressed && { opacity: 0.8 }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={T.h3}>{l.name}</Text>
                  <Text style={[T.small, { marginTop: 3 }]}>{l.note}</Text>
                </View>
                <View style={st.callPill}>
                  <Text style={st.callText}>{l.number}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ))}

        <View style={{ marginTop: 22 }}>
          <Text style={[T.label, { marginBottom: 10 }]}>Anywhere else</Text>
          <Text style={T.body}>Your doctor or a local health service is a great first step. Many countries also have free alcohol helplines and support groups, in person and online.</Text>
        </View>

        <Text style={[T.small, { marginTop: 28, lineHeight: 19 }]}>
          Sundew is a self-help tool for building healthier habits. It isn’t a medical service and doesn’t give medical advice, diagnosis or treatment.
        </Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  urgent: { marginTop: 20, backgroundColor: C.blushSoft, borderRadius: 20, padding: 18 },
  note: { marginTop: 12, backgroundColor: C.sunSoft, borderRadius: 20, padding: 18 },
  line: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 18, padding: 16, marginBottom: 10, ...shadow },
  callPill: { backgroundColor: C.dew, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, marginLeft: 10 },
  callText: { fontFamily: F.semi, fontSize: 13, color: C.white },
});
