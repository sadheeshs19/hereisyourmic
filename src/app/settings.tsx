import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Linking, Pressable, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconButton, Row, T, tap } from '../components/ui';
import { PRO_COUNT } from '../data/poses';
import { LEGAL } from '../lib/legal';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

function Item({ label, note, onPress, children }: { label: string; note?: string; onPress?: () => void; children?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={() => { tap(); onPress?.(); }}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <T>{label}</T>
        {!!note && <T k="small" color={C.mute}>{note}</T>}
      </View>
      {children ?? <Icon name="chevron" size={18} color={C.mute} />}
    </Pressable>
  );
}

export default function Settings() {
  const { data, update } = useStore();
  const { isPro, testMode, restore, setTestPro } = usePro();
  const inset = useSafeAreaInsets();
  const web = (u: string) => () => { WebBrowser.openBrowserAsync(u).catch(() => {}); };
  const sw = { trackColor: { true: C.wax, false: C.line }, thumbColor: '#fff' };
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: inset.top }}>
      <StatusBar style="dark" />
      <Row style={{ paddingHorizontal: 10 }}><IconButton name="back" label="Back" onPress={() => router.back()} /></Row>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: inset.bottom + 32 }}>
        <T k="title" accessibilityRole="header" style={{ marginBottom: 14 }}>Settings</T>
        {isPro ? (
          <Item label="Manage subscription" note="Poselle Pro is on" onPress={() => Linking.openURL(LEGAL.manage)} />
        ) : (
          <Item label="Get Poselle Pro" note={`Unlock ${PRO_COUNT} more poses`} onPress={() => router.push('/paywall')} />
        )}
        <Item label="Restore purchase" onPress={restore} />
        <Item label="Save selfies as you see them" note="Turn off to save front camera photos unmirrored, so text in the photo reads normally.">
          <Switch accessibilityLabel="Save selfies as you see them" value={data.mirror} onValueChange={mirror => update({ mirror })} {...sw} />
        </Item>
        <Item label="Change my answers" note="Sorts the For you tab" onPress={() => router.push('/quiz')} />
        <Item label="Help and contact" onPress={web(LEGAL.support)} />
        <Item label="Privacy policy" onPress={web(LEGAL.privacy)} />
        <Item label="Terms of use" onPress={web(LEGAL.terms)} />
        {testMode && <Item label="Test build: Pro"><Switch value={isPro} onValueChange={setTestPro} {...sw} /></Item>}
        <T k="small" color={C.mute} style={{ marginTop: 20 }}>Poselle {Constants.expoConfig?.version}</T>
      </ScrollView>
    </View>
  );
}
