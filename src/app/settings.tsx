import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton, T, tap } from '../components/ui';
import { LINKS, SUPPORT_EMAIL, TEST_BUILD } from '../lib/config';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { designs, eraseAll, aiReady, uid } = useStore();
  const { isPro, restore } = usePro();
  const open = (u: string) => WebBrowser.openBrowserAsync(u);
  const erase = () =>
    Alert.alert('Delete all designs?', 'Every saved photo and redesign will be removed from this iPhone. This can’t be undone.', [
      { text: 'Keep them', style: 'cancel' },
      { text: 'Delete all', style: 'destructive', onPress: eraseAll },
    ]);

  const groups: [string, [string, () => void][]][] = [
    [
      'Roomlark Pro',
      [
        isPro
          ? ['Manage subscription', () => Linking.openURL('https://apps.apple.com/account/subscriptions')]
          : aiReady || TEST_BUILD
            ? ['See Pro plans', () => router.push('/paywall')]
            : null,
        ['Restore purchases', () => void restore()],
      ].filter(Boolean) as [string, () => void][],
    ],
    [
      'Your photos',
      [
        ['How the AI uses your photo', () => router.push('/consent')],
        [designs.length ? `Delete all designs (${designs.length})` : 'Delete all designs', designs.length ? erase : () => Alert.alert('Nothing to delete', 'You have no saved designs.')],
      ],
    ],
    [
      'Help',
      [
        ['Retake the style quiz', () => router.push('/onboarding')],
        ['Contact support', () => void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Roomlark`).catch(() => Alert.alert('No mail app', `Write to ${SUPPORT_EMAIL}`))],
        ['Privacy policy', () => open(LINKS.privacy)],
        ['Terms of use', () => open(LINKS.terms)],
      ],
    ],
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: insets.bottom + 30 }}>
      <IconButton label="Back" onPress={() => router.back()}>
        <Back />
      </IconButton>
      <Text accessibilityRole="header" style={[T.h1, { marginTop: 16 }]}>
        Settings
      </Text>
      {groups.map(([title, rows]) => (
        <View key={title} style={{ marginTop: 24 }}>
          <Text style={[T.h2, { marginBottom: 8 }]}>{title}</Text>
          <View style={st.group}>
            {rows.map(([label, go], i) => (
              <Pressable key={label} accessibilityRole="button" onPress={() => (tap(), go())} style={({ pressed }) => [st.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.sunk }]}>
                <Text style={st.label}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Text style={[T.small, { marginTop: 24 }]}>
        Roomlark {Constants.expoConfig?.version}
        {TEST_BUILD ? ', test build' : ''}
      </Text>
      <Text selectable style={[T.small, { marginTop: 4 }]}>
        App ID for support: {uid}
      </Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  group: { backgroundColor: C.surface, borderRadius: 12, overflow: 'hidden' },
  row: { minHeight: 54, paddingHorizontal: 16, justifyContent: 'center' },
  label: { fontFamily: F.medium, fontSize: 16, color: C.text },
});
