import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back, Camera, Photos } from '../components/icons';
import { Button, Chip, IconButton, StyleChip, T, tap } from '../components/ui';
import { CHANGES, ROOMS, STYLES, StyleId, styleOf, TONES } from '../lib/catalog';
import { fileUri } from '../lib/files';
import { pickPhoto } from '../lib/photo';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const WAIT = ['Reading the room…', 'Choosing furniture…', 'Setting the light…', 'Almost there…'];

export default function New() {
  const insets = useSafeAreaInsets();
  const { from, style: styleParam } = useLocalSearchParams<{ from?: string; style?: string }>();
  const { settings, designs, aiReady, freeLeft, redesign, moodPreview, uid } = useStore();
  const { isPro } = usePro();
  const source = designs.find(d => d.id === from);
  const [photo, setPhoto] = useState<string | null>(source ? fileUri(source.before) : null);
  const [room, setRoom] = useState(source?.room ?? settings.room);
  const [style, setStyle] = useState<StyleId>(STYLES.some(x => x.id === styleParam) ? (styleParam as StyleId) : settings.style);
  const [change, setChange] = useState(source?.change ?? settings.change);
  const [tone, setTone] = useState(source ? source.tone : settings.tone);
  const [busy, setBusy] = useState<'ai' | 'mood' | null>(null);
  const [line, setLine] = useState(0);
  // Set when we leave for the permission screen, so agreeing there carries on by itself.
  const waiting = useRef(false);

  useEffect(() => {
    if (busy !== 'ai') return;
    setLine(0);
    const t = setInterval(() => setLine(n => Math.min(n + 1, WAIT.length - 1)), 4000);
    return () => clearInterval(t);
  }, [busy]);

  const pick = async (s: 'camera' | 'library') => {
    const uri = await pickPhoto(s);
    if (uri) setPhoto(uri);
  };

  const run = async (kind: 'ai' | 'mood') => {
    if (!photo || busy) return;
    setBusy(kind);
    const c = { room, style, change, tone };
    const r = kind === 'ai' ? await redesign(photo, c) : await moodPreview(photo, c);
    setBusy(null);
    if (r.ok) return router.replace(`/design/${r.design.id}`);
    if (r.reason === 'free_used') return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    Alert.alert(kind === 'ai' ? 'No redesign yet' : 'No preview', r.message);
  };

  const askAi = () => {
    if (!isPro && freeLeft <= 0) return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    if (!settings.aiConsent) {
      waiting.current = true;
      return router.push('/consent');
    }
    run('ai');
  };
  useEffect(() => {
    if (settings.aiConsent && waiting.current) {
      waiting.current = false;
      run('ai');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.aiConsent]);

  if (busy === 'ai' && photo)
    return (
      <View style={{ flex: 1, backgroundColor: C.pine }}>
        <Image source={{ uri: photo }} style={[StyleSheet.absoluteFill, { opacity: 0.35 }]} contentFit="cover" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }} accessibilityLiveRegion="polite">
          <ActivityIndicator size="large" color={C.yellow} />
          <Text style={[T.h1, { color: '#FFFFFF', marginTop: 24, textAlign: 'center' }]}>{WAIT[line]}</Text>
          <Text style={[T.body, { color: '#DCE7E0', marginTop: 8, textAlign: 'center' }]}>
            {styleOf(style).name}, made from your photo. Keep Roomlark open, this can take up to a minute.
          </Text>
        </View>
      </View>
    );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 30 }}>
        <IconButton label="Back" onPress={() => router.back()}>
          <Back />
        </IconButton>
        <Text accessibilityRole="header" style={[T.h1, { marginTop: 16, marginBottom: 14 }]}>
          Redesign a room
        </Text>

        {photo ? (
          <>
            <View style={st.photo}>
              <RoomPhoto uri={photo} />
            </View>
            <View style={{ flexDirection: 'row', gap: 20, marginTop: 10 }}>
              <LinkButton label="Retake" onPress={() => pick('camera')} />
              <LinkButton label="Choose another" onPress={() => pick('library')} />
            </View>
          </>
        ) : (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <PhotoButton label="Take a photo" icon={<Camera size={30} color={C.onPine} />} dark onPress={() => pick('camera')} />
            <PhotoButton label="Choose a photo" icon={<Photos size={30} />} onPress={() => pick('library')} />
          </View>
        )}

        <Title>Room</Title>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {ROOMS.map(r => (
            <Chip key={r.id} label={r.name} on={room === r.id} onPress={() => setRoom(r.id)} />
          ))}
        </ScrollView>

        <Title>Style</Title>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {STYLES.map(x => (
            <StyleChip key={x.id} style={x} on={style === x.id} onPress={() => setStyle(x.id)} />
          ))}
        </View>

        {aiReady ? (
          <>
            <Title>Furniture</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CHANGES.map(c => (
                <Chip key={c.id} label={c.name} on={change === c.id} onPress={() => setChange(c.id)} />
              ))}
            </View>
            <Title>Feel (optional)</Title>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TONES.map(t => (
                <Chip key={t.id} label={t.name} on={tone === t.id} onPress={() => setTone(tone === t.id ? undefined : t.id)} />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={[st.foot, { paddingBottom: insets.bottom + 8 }]}>
        {!photo ? <Text style={[T.small, { textAlign: 'center', marginBottom: 8 }]}>Add a photo to start.</Text> : null}
        {aiReady ? (
          <>
            <Button
              label={isPro || freeLeft > 0 ? 'Redesign with AI' : 'Get more AI redesigns'}
              sub={isPro ? 'High resolution' : freeLeft > 0 ? `Free, ${freeLeft} left` : undefined}
              disabled={!photo || !uid}
              onPress={askAi}
            />
            <Button kind="plain" label="Make a free colour preview" loading={busy === 'mood'} disabled={!photo} onPress={() => run('mood')} />
          </>
        ) : (
          <>
            <Button label="Make a colour preview" loading={busy === 'mood'} disabled={!photo} onPress={() => run('mood')} />
            <Text style={[T.small, { textAlign: 'center', marginTop: 8 }]}>Free, and made on your phone. AI redesigns aren’t switched on yet.</Text>
          </>
        )}
      </View>
    </View>
  );
}

const RoomPhoto = ({ uri }: { uri: string }) => <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Your room photo" />;
const Title = ({ children }: { children: string }) => <Text style={[T.h2, { marginTop: 26, marginBottom: 12 }]}>{children}</Text>;
const LinkButton = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), onPress())}>
    <Text style={T.link}>{label}</Text>
  </Pressable>
);
function PhotoButton({ label, icon, onPress, dark }: { label: string; icon: React.ReactNode; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => (tap(), onPress())} style={({ pressed }) => [st.photoBtn, dark && { backgroundColor: C.pine, borderColor: C.pine }, pressed && { opacity: 0.8 }]}>
      {icon}
      <Text style={[st.photoText, dark && { color: C.onPine }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  photo: { aspectRatio: 4 / 3, borderRadius: 12, overflow: 'hidden', backgroundColor: C.sunk },
  photoBtn: { flex: 1, height: 132, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, padding: 16, justifyContent: 'space-between' },
  photoText: { fontFamily: F.semi, fontSize: 16, color: C.text },
  foot: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
});
