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
  ['What is sent', 'The photo you choose and the look you picked. Nothing else about you.'],
  ['Who makes the look', 'Our AI partner, fal.ai, edits the photo to show the new hair and sends the result back.'],
  ['What we keep', 'Maneva does not keep your photos on its servers. Your photos and looks are saved only on this phone.'],
  ['Only for your look', 'Maneva never uses your photo to train AI, and our partner is asked to delete it after making your look.'],
];

export default function Consent() {
  const insets = useSafeAreaInsets();
  const { updateSettings } = useStore();

  const agree = () => {
    updateSettings({ aiConsent: true });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 34 }}>
        <Text style={st.kicker}>BEFORE YOUR FIRST LOOK</Text>
        <Text style={st.h1}>Your photo, your call.</Text>
        <Text style={st.lede}>To show you a new hairstyle, Maneva sends your photo to an AI service. Here is exactly what happens.</Text>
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
        <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8} style={{ marginTop: 22 }}>
          <Text style={st.link}>Read the privacy policy</Text>
        </Pressable>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12 }}>
        <PrimaryButton label="Allow and continue" onPress={agree} />
        <GhostButton label="Not now" onPress={() => router.back()} style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  kicker: { color: C.rose, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 32, letterSpacing: -0.6, marginTop: 8 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginTop: 10 },
  point: { flexDirection: 'row', gap: 14 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.rose, marginTop: 6 },
  pTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  pBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 2 },
  link: { color: C.rose, fontFamily: F.semi, fontSize: 14 },
});
