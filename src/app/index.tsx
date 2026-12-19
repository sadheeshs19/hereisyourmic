import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Gear, Mark, Sparkle } from '../components/icons';
import { IconButton, PrimaryButton, ProBadge, tap } from '../components/ui';
import { DEMO } from '../lib/api';
import { pickPhoto } from '../lib/photo';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { describe, Group, GROUPS, STYLES } from '../lib/styles';
import { C, F } from '../lib/theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { settings, setPhoto, looks, makeLook } = useStore();
  const { isPro } = usePro();
  const [group, setGroup] = useState<Group>('cuts');
  const [shape, setShape] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const items = useMemo(() => STYLES.filter(s => s.group === group), [group]);
  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const choosePhoto = async (src: 'camera' | 'library') => {
    const uri = await pickPhoto(src);
    if (uri) await setPhoto(uri);
  };

  const askPhoto = () =>
    Alert.alert('Add your photo', 'Face the camera in good light, with your hair visible.', [
      { text: 'Take a selfie', onPress: () => choosePhoto('camera') },
      { text: 'Choose a photo', onPress: () => choosePhoto('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const pick = (id: string, g: Group) => {
    tap();
    if (g === 'colour') setColour(c => (c === id ? null : id));
    else setShape(s => (s === id ? null : id));
  };

  const tryIt = async () => {
    if (!shape && !colour) return;
    if (!settings.photo) return askPhoto();
    if (!settings.aiConsent) return router.push('/consent');
    if (!isPro && settings.freeLeft <= 0) return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    setBusy(true);
    const r = await makeLook(shape, colour, settings.uid, isPro);
    setBusy(false);
    if (r.ok) return router.push({ pathname: '/look/[id]', params: { id: r.id } });
    if (r.reason === 'free_used') return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    if (r.reason === 'not_configured') return Alert.alert('Not ready yet', 'Looks turn on once the app is set up. Please try again later.');
    if (r.reason === 'network') return Alert.alert('No connection', 'Check your internet and try again.');
    if (r.reason === 'daily_limit') return Alert.alert('That is a lot of looks', 'You have reached today’s limit. Come back tomorrow for more.');
    Alert.alert('That did not work', r.message || 'Please try again.');
  };

  const chosen = describe(shape, colour);
  const ready = !!(shape || colour);
  const sub = !ready ? 'Pick a cut, bangs or a colour' : isPro ? 'Unlimited looks with Pro' : settings.freeLeft > 0 ? `${settings.freeLeft} free ${settings.freeLeft === 1 ? 'look' : 'looks'} left` : 'Unlock with Maneva Pro';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 150 }}>
        <View style={[st.top, st.pad]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Mark size={26} />
            <Text style={st.brand}>Maneva</Text>
            {isPro ? <ProBadge /> : null}
          </View>
          <IconButton label="Settings" onPress={() => router.push('/settings')}>
            <Gear />
          </IconButton>
        </View>

        <View style={st.pad}>
          <Text style={st.h1}>
            See it on you{'\n'}
            <Text style={st.h1i}>before the salon.</Text>
          </Text>
        </View>

        {DEMO ? (
          <View style={[st.pad, { marginTop: 12 }]}>
            <View style={st.demo}>
              <Text style={st.demoText}>Test version: looks show your own photo until the AI service is connected.</Text>
            </View>
          </View>
        ) : null}

        <View style={[st.pad, { marginTop: 18 }]}>
          {settings.photo ? (
            <View style={st.photoRow}>
              <Pressable onPress={askPhoto}>
                <Image source={{ uri: settings.photo }} style={st.photo} contentFit="cover" />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={st.photoTitle}>Your photo</Text>
                <Text style={st.photoBody}>Front-facing with your hair in view works best.</Text>
                <Pressable onPress={() => (tap(), askPhoto())} hitSlop={8} style={st.change}>
                  <Text style={st.changeText}>Change photo</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <LinearGradient colors={['#F7E3DF', '#F2D3D3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.empty}>
              <View style={st.emptyFace}>
                <View style={st.emptyHead} />
                <View style={st.emptyBody} />
              </View>
              <Text style={st.emptyTitle}>Start with a selfie</Text>
              <Text style={st.emptyText}>Look straight at the camera in soft light. Pull your hair back from your face if you can.</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                <Pressable onPress={() => (tap(), choosePhoto('camera'))} style={[st.pill, st.pillOn]}>
                  <Text style={[st.pillText, { color: '#fff' }]}>Take a selfie</Text>
                </Pressable>
                <Pressable onPress={() => (tap(), choosePhoto('library'))} style={st.pill}>
                  <Text style={st.pillText}>Choose a photo</Text>
                </Pressable>
              </View>
            </LinearGradient>
          )}
        </View>

        {looks.length ? (
          <View style={{ marginTop: 22 }}>
            <View style={[st.pad, st.rowBetween]}>
              <Text style={st.section}>Your looks</Text>
              <Pressable onPress={() => (tap(), router.push('/looks'))} hitSlop={8}>
                <Text style={st.link}>See all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingTop: 10 }}>
              {looks.slice(0, 8).map(l => (
                <Pressable key={l.id} onPress={() => (tap(), router.push({ pathname: '/look/[id]', params: { id: l.id } }))}>
                  <Image source={{ uri: l.after || l.before }} style={[st.thumb, l.status !== 'done' && { opacity: 0.5 }]} contentFit="cover" />
                  <Text style={st.thumbLabel} numberOfLines={1}>
                    {l.status === 'making' ? 'Styling…' : l.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <Text style={[st.section, st.pad, { marginTop: 26 }]}>Choose your look</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 12 }}>
          {GROUPS.map(g => {
            const on = g.id === group;
            const has = g.id === 'colour' ? !!colour : STYLES.some(s => s.id === shape && s.group === g.id);
            return (
              <Pressable key={g.id} onPress={() => (tap(), setGroup(g.id))} style={[st.tab, on && st.tabOn]}>
                <Text style={[st.tabText, on && { color: '#fff' }]}>{g.label}</Text>
                {has ? <View style={[st.tabDot, on && { backgroundColor: '#fff' }]} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        {group === 'colour' ? (
          <Text style={[st.hint, st.pad]}>Colour goes with any cut. Pick one of each to see them together.</Text>
        ) : (
          <Text style={[st.hint, st.pad]}>Pick one shape. You can add a colour from the Colour tab.</Text>
        )}

        <View style={[st.grid, st.pad]}>
          {items.map(s => {
            const on = s.id === shape || s.id === colour;
            return (
              <Pressable key={s.id} onPress={() => pick(s.id, s.group)} style={({ pressed }) => [st.tile, on && st.tileOn, pressed && { opacity: 0.85 }]}>
                <LinearGradient colors={s.swatch} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.swatch}>
                  {s.group !== 'colour' ? <Text style={st.swatchLetter}>{s.name.slice(0, 1)}</Text> : null}
                  {on ? (
                    <View style={st.tick}>
                      <Check size={10} />
                    </View>
                  ) : null}
                </LinearGradient>
                <Text style={st.tileName}>{s.name}</Text>
                <Text style={st.tileBlurb} numberOfLines={2}>
                  {s.blurb}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <LinearGradient colors={['rgba(251,245,239,0)', C.bg, C.bg]} style={[st.footer, { paddingBottom: insets.bottom + 14 }]} pointerEvents="box-none">
        {ready ? <Text style={st.chosen} numberOfLines={1}>{chosen.title}</Text> : null}
        <PrimaryButton label={ready ? 'See it on me' : 'Pick a look'} sub={sub} onPress={tryIt} loading={busy} style={!ready && { opacity: 0.55 }} />
      </LinearGradient>
    </View>
  );
}

const st = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: C.text, fontFamily: F.serif, fontSize: 24, letterSpacing: -0.3 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 36, letterSpacing: -0.8, lineHeight: 42 },
  h1i: { fontFamily: F.serifItalic, color: C.rose },
  demo: { backgroundColor: '#FFF4E3', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#F1DDB8' },
  demoText: { color: '#7A5A22', fontFamily: F.medium, fontSize: 13, lineHeight: 18 },
  photoRow: { flexDirection: 'row', gap: 16, alignItems: 'center', backgroundColor: C.surface, borderRadius: 22, padding: 12, borderWidth: 1, borderColor: C.line },
  photo: { width: 84, height: 112, borderRadius: 14, backgroundColor: C.surface2 },
  photoTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  photoBody: { color: C.dim, fontFamily: F.body, fontSize: 13, lineHeight: 18, marginTop: 3 },
  change: { alignSelf: 'flex-start', marginTop: 10, backgroundColor: C.blush, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  changeText: { color: C.roseDeep, fontFamily: F.semi, fontSize: 13 },
  empty: { borderRadius: 26, padding: 22, alignItems: 'center' },
  emptyFace: { width: 78, height: 92, alignItems: 'center', marginBottom: 12 },
  emptyHead: { width: 46, height: 52, borderRadius: 26, backgroundColor: 'rgba(180,83,106,0.25)', borderTopWidth: 10, borderColor: 'rgba(180,83,106,0.45)' },
  emptyBody: { width: 78, height: 34, borderTopLeftRadius: 40, borderTopRightRadius: 40, backgroundColor: 'rgba(180,83,106,0.18)', marginTop: 6 },
  emptyTitle: { color: C.text, fontFamily: F.serif, fontSize: 22 },
  emptyText: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 6 },
  pill: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: '#fff' },
  pillOn: { backgroundColor: C.rose },
  pillText: { color: C.text, fontFamily: F.semi, fontSize: 14 },
  section: { color: C.text, fontFamily: F.serif, fontSize: 20 },
  link: { color: C.rose, fontFamily: F.semi, fontSize: 14 },
  thumb: { width: 82, height: 108, borderRadius: 14, backgroundColor: C.surface2 },
  thumbLabel: { width: 82, color: C.dim, fontFamily: F.medium, fontSize: 11, marginTop: 5 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  tabOn: { backgroundColor: C.text, borderColor: C.text },
  tabText: { color: C.text, fontFamily: F.semi, fontSize: 14 },
  tabDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.rose },
  hint: { color: C.faint, fontFamily: F.body, fontSize: 13, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.8%', backgroundColor: C.surface, borderRadius: 20, padding: 10, borderWidth: 1.5, borderColor: C.line },
  tileOn: { borderColor: C.rose, backgroundColor: '#FFF7F6' },
  swatch: { height: 74, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  swatchLetter: { color: 'rgba(43,29,31,0.35)', fontFamily: F.serifItalic, fontSize: 34 },
  tick: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  tileName: { color: C.text, fontFamily: F.semi, fontSize: 15, marginTop: 10 },
  tileBlurb: { color: C.dim, fontFamily: F.body, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, paddingHorizontal: 20 },
  chosen: { color: C.text, fontFamily: F.semi, fontSize: 14, textAlign: 'center', marginBottom: 8 },
});
