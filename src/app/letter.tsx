import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew } from '../components/Dew';
import { Header, PrimaryButton, T } from '../components/ui';
import { buildLetter } from '../lib/letter';
import { dewStage } from '../lib/plan';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F, shadow, skyById } from '../lib/theme';

const short = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

export default function LetterScreen() {
  const insets = useSafeAreaInsets();
  const { profile, logs } = useStore();
  const { isPro } = usePro();
  const letter = isPro ? buildLetter(profile, logs) : null;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Sunday letter" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
        <Dew size={110} stage={dewStage(Object.keys(logs).length).stage} mood="happy" sky={skyById(profile.sky, isPro)} float style={{ alignSelf: 'center' }} />
        {letter ? (
          <View style={st.paper}>
            <Text style={T.small}>
              {short(letter.from)} to {short(letter.to)}
            </Text>
            <Text style={[T.h2, { marginTop: 10 }]}>Dear {profile.name || 'you'},</Text>
            {letter.paragraphs.map(p => (
              <Text key={p} style={st.para}>
                {p}
              </Text>
            ))}
            <Text style={[st.para, { fontFamily: F.serifItalic, fontSize: 20, lineHeight: 29 }]}>{letter.question}</Text>
            <Text style={st.para}>See you this evening,{'\n'}Dew</Text>
          </View>
        ) : (
          <View style={st.paper}>
            <Text style={T.h2}>{isPro ? 'Your first letter is on its way.' : 'Every Sunday, Dew writes to you.'}</Text>
            <Text style={st.para}>
              {isPro
                ? 'Check in on any evening this week, and Dew will write to you on Sunday.'
                : 'A short, kind note about your week, made from your own check-ins. It’s written on your phone and stays there.'}
            </Text>
            {isPro ? null : <PrimaryButton label="See Sundew Plus" style={{ marginTop: 22 }} onPress={() => router.push({ pathname: '/paywall', params: { from: 'letter' } })} />}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  paper: { marginTop: 14, backgroundColor: C.surface, borderRadius: 28, padding: 24, ...shadow },
  para: { fontFamily: F.body, fontSize: 17, lineHeight: 27, color: C.text, marginTop: 14 },
});
