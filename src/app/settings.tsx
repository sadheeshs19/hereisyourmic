import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chevron } from '../components/icons';
import { Card, Eyebrow, PlusBadge } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { cancelAll, cancelHealth, cancelPotty, ensurePermission, scheduleHealth } from '../lib/notify';
import { usePro } from '../lib/pro';
import { ageLabel, fmtDate, fmtMin } from '../lib/puppy';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const SIZE_LABEL = { toy: 'Toy', small: 'Small', medium: 'Medium', large: 'Large', giant: 'Giant' };

export default function Settings() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const { isPro, restore } = usePro();
  const p = store.profile;

  const setReminder = async (kind: 'potty' | 'health', v: boolean) => {
    if (!isPro) return router.push('/paywall');
    if (!p) return;
    if (!v) {
      store.updateSettings(kind === 'potty' ? { pottyReminders: false } : { healthReminders: false });
      (kind === 'potty' ? cancelPotty() : cancelHealth()).catch(() => {});
      return;
    }
    const ok = await ensurePermission();
    if (!ok) {
      Alert.alert('Notifications are off', 'Turn on notifications for Wagling in your phone settings.');
      return;
    }
    store.updateSettings(kind === 'potty' ? { pottyReminders: true } : { healthReminders: true });
    if (kind === 'health') scheduleHealth(p, store.health).catch(() => {});
  };

  const reset = () =>
    Alert.alert('Start over?', 'This removes your puppy, logs and checklists from this phone. Your subscription is not affected.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove everything',
        style: 'destructive',
        onPress: () => {
          cancelAll().catch(() => {});
          store.resetAll();
          router.replace('/onboarding');
        },
      },
    ]);

  const manage = () =>
    Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions').catch(() => {});

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.top, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityLabel="Back" onPress={() => router.back()} hitSlop={10} style={s.back}>
          <Chevron dir="left" color={C.text} size={22} />
        </Pressable>
        <Text style={s.h}>Settings</Text>
        <View style={s.back} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 30 }}>
        {p ? (
          <Card>
            <Eyebrow>Puppy</Eyebrow>
            <Row k="Name" v={p.name} />
            <Row k="Age" v={ageLabel(p)} />
            <Row k="Home since" v={fmtDate(p.home)} />
            <Row k="Adult size" v={SIZE_LABEL[p.size]} />
            <Row k="Day" v={`${fmtMin(p.wakeMin)} to ${fmtMin(p.bedMin)}`} />
            <Pressable onPress={() => router.push('/onboarding')} style={{ paddingTop: 12 }}>
              <Text style={s.link}>Edit details</Text>
            </Pressable>
          </Card>
        ) : null}

        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Eyebrow>Reminders</Eyebrow>
            {!isPro ? <PlusBadge /> : null}
          </View>
          <Toggle label="Potty breaks" sub="After each logged trip, when the next one is due." value={store.settings.pottyReminders && isPro} onChange={v => setReminder('potty', v)} />
          <Toggle label="Vaccines and worming" sub="At 10 AM on the day each one is due." value={store.settings.healthReminders && isPro} onChange={v => setReminder('health', v)} />
        </Card>

        <Card>
          <Eyebrow>Wagling Plus</Eyebrow>
          <Text style={s.body}>{isPro ? 'Active on this account. Thank you.' : 'Not active.'}</Text>
          {!isPro ? <Link label="See plans" onPress={() => router.push('/paywall')} /> : <Link label="Manage subscription" onPress={manage} />}
          <Link label="Restore purchases" onPress={() => restore()} />
        </Card>

        <Card>
          <Link label="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
          <Link label="Terms of use" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <Pressable onPress={reset} style={{ paddingVertical: 12 }}>
            <Text style={[s.link, { color: C.warn }]}>Start over</Text>
          </Pressable>
        </Card>
        <Text style={s.fine}>Wagling gives general puppy care tips. It is not a vet. If you are worried about your puppy’s health, call your vet.</Text>
      </ScrollView>
    </View>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={s.row}>
      <Text style={s.k}>{k}</Text>
      <Text style={s.v}>{v}</Text>
    </View>
  );
}

function Toggle({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[s.row, { alignItems: 'center' }]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={s.v}>{label}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.accent, false: C.line }} thumbColor="#fff" />
    </View>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.row, { alignItems: 'center' }]}>
      <Text style={[s.v, { flex: 1 }]}>{label}</Text>
      <Chevron size={16} color={C.faint} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 6 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h: { fontFamily: F.serif, fontSize: 20, color: C.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  k: { fontFamily: F.body, fontSize: 15, color: C.dim },
  v: { fontFamily: F.medium, fontSize: 15, color: C.text },
  sub: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  body: { fontFamily: F.body, fontSize: 15, color: C.text, marginTop: 8 },
  link: { fontFamily: F.semi, fontSize: 15, color: C.accentDeep },
  fine: { fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.faint, paddingHorizontal: 6 },
});
