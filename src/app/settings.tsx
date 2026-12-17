import Constants from 'expo-constants';
import { router } from 'expo-router';
import React from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton, ProBadge, tap } from '../components/ui';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useStore();
  const { isPro, restore } = usePro();

  const manage = () =>
    Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20 }}>
      <IconButton label="Back" onPress={() => router.back()}>
        <Back />
      </IconButton>
      <Text style={st.h1}>Settings</Text>

      <Text style={st.section}>PROMPTER</Text>
      <View style={st.group}>
        <View style={st.row}>
          <Text style={st.label}>Countdown</Text>
          <View style={st.seg}>
            {[0, 3, 5].map(n => (
              <Pressable key={n} onPress={() => (tap(), updateSettings({ countdown: n }))} style={[st.segItem, settings.countdown === n && st.segOn]}>
                <Text style={[st.segText, settings.countdown === n && { color: C.ink }]}>{n ? `${n}s` : 'Off'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={st.div} />
        <View style={st.row}>
          <Text style={st.label}>Mirror text</Text>
          <Switch value={settings.mirror} onValueChange={v => updateSettings({ mirror: v })} trackColor={{ true: C.glint, false: C.line }} thumbColor={C.text} />
        </View>
        <View style={st.div} />
        <View style={st.row}>
          <Text style={st.label}>Speed</Text>
          <Text style={st.value}>{settings.wpm} words/min</Text>
        </View>
      </View>

      <Text style={st.section}>GLINT PRO</Text>
      <View style={st.group}>
        <View style={st.row}>
          <Text style={st.label}>Status</Text>
          {isPro ? <ProBadge /> : <Text style={st.value}>Free</Text>}
        </View>
        {!isPro ? (
          <>
            <View style={st.div} />
            <Pressable style={st.row} onPress={() => router.push({ pathname: '/paywall', params: { from: 'banner' } })}>
              <Text style={[st.label, { color: C.glint }]}>Try Glint Pro free</Text>
            </Pressable>
          </>
        ) : null}
        <View style={st.div} />
        <Pressable style={st.row} onPress={() => restore()}>
          <Text style={st.label}>Restore purchases</Text>
        </Pressable>
        <View style={st.div} />
        <Pressable style={st.row} onPress={manage}>
          <Text style={st.label}>Manage subscription</Text>
        </Pressable>
      </View>

      <Text style={st.foot}>Glint {Constants.expoConfig?.version ?? ''}. Your scripts stay on this phone.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.serif, fontSize: 34, letterSpacing: -0.6, marginTop: 14, marginBottom: 8 },
  section: { color: C.faint, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.6, marginTop: 24, marginBottom: 8, marginLeft: 4 },
  group: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: 16 },
  div: { height: 1, backgroundColor: C.line, marginLeft: 16 },
  label: { color: C.text, fontFamily: F.medium, fontSize: 15 },
  value: { color: C.dim, fontFamily: F.body, fontSize: 14 },
  seg: { flexDirection: 'row', backgroundColor: C.surface2, borderRadius: 10, padding: 3 },
  segItem: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  segOn: { backgroundColor: C.glint },
  segText: { color: C.dim, fontFamily: F.semi, fontSize: 13 },
  foot: { color: C.faint, fontFamily: F.body, fontSize: 12, textAlign: 'center', marginTop: 30 },
});
