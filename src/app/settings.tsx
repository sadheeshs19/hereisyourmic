import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton, ProBadge, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || '';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { looks, deleteLook, updateSettings } = useStore();
  const { isPro, restore } = usePro();

  const manage = () => Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');

  const clearAll = () =>
    Alert.alert('Delete all looks?', 'Every look and your photo will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete all',
        style: 'destructive',
        onPress: () => {
          looks.forEach(l => deleteLook(l.id));
          updateSettings({ photo: null });
        },
      },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20 }}>
      <IconButton label="Back" onPress={() => router.back()}>
        <Back />
      </IconButton>
      <Text style={st.h1}>Settings</Text>

      <Text style={st.section}>MANEVA PRO</Text>
      <View style={st.group}>
        {isPro ? (
          <Row label="Manage subscription" right={<ProBadge />} onPress={manage} />
        ) : (
          <Row label="Get Maneva Pro" onPress={() => router.push({ pathname: '/paywall', params: { from: 'banner' } })} accent />
        )}
        <View style={st.div} />
        <Row label="Restore purchases" onPress={() => restore()} />
      </View>

      <Text style={st.section}>YOUR PHOTOS</Text>
      <View style={st.group}>
        <Row label={`Delete all looks (${looks.length})`} onPress={clearAll} />
        <View style={st.div} />
        <Row label="How your photo is used" onPress={() => router.push('/consent')} />
      </View>

      <Text style={st.section}>ABOUT</Text>
      <View style={st.group}>
        <Row label="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
        <View style={st.div} />
        <Row label="Terms of use" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
        {SUPPORT_EMAIL ? (
          <>
            <View style={st.div} />
            <Row label="Contact support" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
          </>
        ) : null}
      </View>
      <Text style={st.version}>Maneva {Constants.expoConfig?.version ?? ''}</Text>
    </ScrollView>
  );
}

function Row({ label, onPress, right, accent }: { label: string; onPress: () => void; right?: React.ReactNode; accent?: boolean }) {
  return (
    <Pressable onPress={() => (tap(), onPress())} style={({ pressed }) => [st.row, pressed && { opacity: 0.6 }]}>
      <Text style={[st.label, accent && { color: C.rose }]}>{label}</Text>
      {right}
    </Pressable>
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.serif, fontSize: 32, letterSpacing: -0.6, marginTop: 14 },
  section: { color: C.faint, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.3, marginTop: 26, marginBottom: 8 },
  group: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 15 },
  label: { color: C.text, fontFamily: F.medium, fontSize: 15 },
  div: { height: 1, backgroundColor: C.line, marginLeft: 16 },
  version: { color: C.faint, fontFamily: F.body, fontSize: 12, textAlign: 'center', marginTop: 26 },
});
