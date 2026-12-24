import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew } from '../components/Dew';
import { Chevron } from '../components/icons';
import { Card, Chip, Header, PlusBadge, Stepper, T, tap } from '../components/ui';
import { WHYS } from '../lib/content';
import { LEGAL } from '../lib/legal';
import { money } from '../lib/money';
import { usePro } from '../lib/pro';
import { cancelDaily, scheduleDaily } from '../lib/reminders';
import { Goal, goalLabel, useStore } from '../lib/store';
import { C, F, SKIES, skyById } from '../lib/theme';

const GOALS: Goal[] = ['cutback', 'break', 'free'];

function hourLabel(h: number) {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, resetAll } = useStore();
  const { isPro, restore, trialDays } = usePro();
  const current = skyById(profile.sky, isPro).id;
  const [name, setName] = useState(profile.name);
  const [customWhy, setCustomWhy] = useState('');
  const allWhys = Array.from(new Set([...WHYS, ...profile.whys]));

  const toggleReminder = async (on: boolean) => {
    if (on) {
      const ok = await scheduleDaily(profile.reminder.hour, profile.reminder.minute);
      if (!ok) {
        Alert.alert('Reminders are off', Platform.OS === 'web' ? 'Reminders work in the phone app.' : 'Allow notifications for Sundew in your phone settings to get a daily check-in reminder.');
        return;
      }
    } else {
      await cancelDaily();
    }
    updateProfile({ reminder: { ...profile.reminder, on } });
  };

  const setHour = async (hour: number) => {
    updateProfile({ reminder: { ...profile.reminder, hour } });
    if (profile.reminder.on) await scheduleDaily(hour, profile.reminder.minute);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        <Text style={st.section}>You</Text>
        <Card>
          <Text style={T.small}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onEndEditing={() => updateProfile({ name: name.trim() })}
            onBlur={() => updateProfile({ name: name.trim() })}
            placeholder="Your name"
            placeholderTextColor={C.faint}
            style={st.input}
            maxLength={24}
          />
        </Card>

        <Text style={st.section}>Your sky</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {SKIES.map(sk => (
            <Pressable
              key={sk.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: current === sk.id }}
              accessibilityLabel={`${sk.name}${sk.free || isPro ? '' : ', with Plus'}`}
              onPress={() => {
                tap();
                if (sk.free || isPro) updateProfile({ sky: sk.id });
                else router.push({ pathname: '/paywall', params: { from: 'sky' } });
              }}
              style={[st.sky, current === sk.id && { borderColor: C.plum }]}
            >
              <LinearGradient colors={sk.sky} style={st.skyArt}>
                <Dew size={58} stage={1} sky={sk} shadow={false} />
              </LinearGradient>
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 11 }}>
                <Text style={[T.small, { flex: 1, color: C.text }]}>{sk.name}</Text>
                {sk.free || isPro ? null : <PlusBadge />}
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={st.section}>Your plan</Text>
        <Card style={{ paddingVertical: 4 }}>
          <Row label="Retake the quiz with Dew" onPress={() => router.push('/onboarding')} last />
        </Card>

        <Text style={st.section}>Your goal</Text>
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {GOALS.map(g => (
              <Chip
                key={g}
                label={goalLabel(g)}
                on={profile.goal === g}
                onPress={() => updateProfile({ goal: g, weeklyLimit: g === 'cutback' ? Math.max(1, profile.weeklyLimit) : 0 })}
              />
            ))}
          </View>
          {profile.goal === 'cutback' ? (
            <View style={{ marginTop: 10 }}>
              <Text style={[T.small, { textAlign: 'center', marginBottom: 8 }]}>Weekly target (drinks)</Text>
              <Stepper value={profile.weeklyLimit} onChange={n => updateProfile({ weeklyLimit: n })} min={0} max={70} />
            </View>
          ) : null}
        </Card>

        <Text style={st.section}>Your reasons</Text>
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {allWhys.map(w => (
              <Chip
                key={w}
                label={w}
                on={profile.whys.includes(w)}
                onPress={() => updateProfile({ whys: profile.whys.includes(w) ? profile.whys.filter(x => x !== w) : [...profile.whys, w] })}
              />
            ))}
          </View>
          <TextInput
            value={customWhy}
            onChangeText={setCustomWhy}
            placeholder="Add your own, e.g. Saturday mornings at the park"
            placeholderTextColor={C.faint}
            style={[st.input, { fontSize: 15 }]}
            maxLength={60}
            returnKeyType="done"
            onSubmitEditing={() => {
              const w = customWhy.trim();
              if (w && !profile.whys.includes(w)) updateProfile({ whys: [...profile.whys, w] });
              setCustomWhy('');
            }}
          />
        </Card>

        <Text style={st.section}>Your numbers</Text>
        <Card>
          <Text style={[T.small, { textAlign: 'center', marginBottom: 8 }]}>Usual drinks a week, before Sundew</Text>
          <Stepper value={profile.baselinePerWeek} onChange={n => updateProfile({ baselinePerWeek: n })} min={0} max={80} />
          <Text style={[T.small, { textAlign: 'center', marginTop: 18, marginBottom: 8 }]}>Cost of one drink</Text>
          <Stepper value={profile.costPerDrink} onChange={n => updateProfile({ costPerDrink: n })} min={0} max={50} format={n => money(n, profile.currency)} />
        </Card>

        <Text style={st.section}>Daily reminder</Text>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={T.h3}>Evening check-in</Text>
              <Text style={T.small}>A gentle nudge to log your day</Text>
            </View>
            <Switch value={profile.reminder.on} onValueChange={toggleReminder} trackColor={{ true: C.dew, false: C.line }} thumbColor={C.white} />
          </View>
          {profile.reminder.on ? (
            <View style={{ marginTop: 14 }}>
              <Stepper value={profile.reminder.hour} onChange={setHour} min={6} max={23} format={hourLabel} />
            </View>
          ) : null}
        </Card>

        <Text style={st.section}>Sundew Plus</Text>
        <Card style={{ paddingVertical: 4 }}>
          <Row label={isPro ? 'Plus is active' : trialDays ? `Try Plus free for ${trialDays} days` : 'See what’s in Plus'} onPress={() => (isPro ? null : router.push('/paywall'))} />
          <Row label="Restore purchases" onPress={() => restore()} last />
        </Card>

        <Text style={st.section}>Help and privacy</Text>
        <Card style={{ paddingVertical: 4 }}>
          <Row label="Get support" onPress={() => router.push('/help')} />
          <Row label="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
          <Row label="Terms of use" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <Row
            label="Start over"
            danger
            last
            onPress={() => {
              const go = async () => {
                await cancelDaily();
                await resetAll();
                router.replace('/onboarding');
              };
              if (Platform.OS === 'web') {
                go();
                return;
              }
              Alert.alert('Start over?', 'This deletes your check-ins, notes and plan from this phone. It can’t be undone.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete everything', style: 'destructive', onPress: go },
              ]);
            }}
          />
        </Card>
        <Text style={[T.small, { textAlign: 'center', marginTop: 20 }]}>Your data stays on this phone. Sundew has no account and no server.</Text>
      </ScrollView>
    </View>
  );
}

function Row({ label, onPress, last, danger }: { label: string; onPress: () => void; last?: boolean; danger?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [st.row, last && { borderBottomWidth: 0 }, pressed && { opacity: 0.6 }]}
    >
      <Text style={[T.body, { flex: 1 }, danger && { color: '#B4483A' }]}>{label}</Text>
      <Chevron />
    </Pressable>
  );
}

const st = StyleSheet.create({
  sky: { width: '48%', flexGrow: 1, borderRadius: 22, borderWidth: 2, borderColor: C.line, backgroundColor: C.surface, overflow: 'hidden' },
  skyArt: { height: 96, alignItems: 'center', justifyContent: 'center' },
  section: { fontFamily: F.semi, fontSize: 14, color: C.dim, marginTop: 22, marginBottom: 10 },
  input: { marginTop: 8, backgroundColor: C.surface2, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.medium, fontSize: 17, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
});
