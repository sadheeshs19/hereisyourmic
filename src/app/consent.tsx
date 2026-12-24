import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '../components/ui';
import { LINKS } from '../lib/config';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

// Asked once, before the first photo leaves the phone (App Review Guideline 5.1.2(i)).
// If IMAGE_PROVIDER changes on the server, change the company named here and on the privacy page.
const POINTS = [
  ['What is sent', 'The room photo you chose, plus the room, style and furniture options you picked. Location and camera details are removed first.'],
  ['Who gets it', 'Our server passes it to fal, the company that runs the AI image model. fal sends the redesign back.'],
  ['What we keep', 'Roomlark’s server doesn’t store your photo or the redesign. We count redesigns against a random ID for this app, with no name or email.'],
  ['Before you send', 'Leave out people, documents and anything private in the room.'],
];

export default function Consent() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 34 }}>
        <Text accessibilityRole="header" style={T.h1}>
          Send this photo to the AI?
        </Text>
        <Text style={[T.body, { marginTop: 8, marginBottom: 12 }]}>A redesign can’t be made on your phone alone. Here is what happens to your photo.</Text>
        {POINTS.map(([t, b]) => (
          <View key={t} style={{ paddingVertical: 14, borderTopWidth: 1, borderTopColor: C.line }}>
            <Text style={T.h2}>{t}</Text>
            <Text style={[T.body, { marginTop: 3 }]}>{b}</Text>
          </View>
        ))}
        <Pressable accessibilityRole="link" hitSlop={10} onPress={() => WebBrowser.openBrowserAsync(LINKS.privacy)} style={{ marginTop: 10, alignSelf: 'flex-start' }}>
          <Text style={T.link}>Read the privacy policy</Text>
        </Pressable>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 10 }}>
        {settings.aiConsent ? (
          <>
            <Button label="Done" onPress={() => router.back()} />
            <Button kind="plain" label="Stop allowing this" onPress={() => (update({ aiConsent: false }), router.back())} />
          </>
        ) : (
          <>
            <Button label="Allow and continue" onPress={() => (router.back(), update({ aiConsent: true }))} />
            <Button kind="plain" label="Not now" onPress={() => router.back()} />
          </>
        )}
      </View>
    </View>
  );
}
