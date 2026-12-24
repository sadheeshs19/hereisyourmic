import { Redirect, router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compare, DesignImage } from '../components/compare';
import { Mark, Sliders } from '../components/icons';
import { RoomArt } from '../components/roomart';
import { Button, IconButton, T, tap } from '../components/ui';
import { roomName, styleOf } from '../lib/catalog';
import { TEST_BUILD } from '../lib/config';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { settings, designs, aiReady, freeLeft, refresh } = useStore();
  const { isPro } = usePro();
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const status = !aiReady
    ? 'Colour previews are free and made on your phone.'
    : isPro
      ? 'Roomlark Pro is on. High-res redesigns.'
      : freeLeft > 0
        ? 'Your first AI redesign is free.'
        : 'Colour previews stay free. Pro adds more AI redesigns.';

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: insets.bottom + 130 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Mark size={30} />
          <Text style={st.brand}>Roomlark</Text>
          <View style={{ flex: 1 }} />
          <IconButton label="Settings" onPress={() => router.push('/settings')}>
            <Sliders />
          </IconButton>
        </View>

        {designs.length ? (
          <>
            <Text accessibilityRole="header" style={[T.h1, { marginTop: 22 }]}>
              Saved designs
            </Text>
            <View style={st.grid}>
              {designs.map(d => (
                <Pressable
                  key={d.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${roomName(d.room)}, ${styleOf(d.style).name}${d.kind === 'mood' ? ', colour preview' : ''}`}
                  onPress={() => (tap(), router.push(`/design/${d.id}`))}
                  style={({ pressed }) => [st.card, pressed && { opacity: 0.8 }]}
                >
                  <View style={{ aspectRatio: 1 }}>
                    <DesignImage d={d} side="after" />
                  </View>
                  <View style={{ padding: 11 }}>
                    <Text numberOfLines={1} style={st.cardName}>
                      {styleOf(d.style).name}
                    </Text>
                    <Text numberOfLines={1} style={T.small}>
                      {roomName(d.room)}
                      {d.kind === 'mood' ? ', colours' : ''}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/sample')} hitSlop={10} style={{ marginTop: 22, alignSelf: 'flex-start' }}>
              <Text style={T.link}>Play with the sample room</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={[T.h1, { marginTop: 22 }]}>
              Start with one photo
            </Text>
            <Text style={[T.body, { marginTop: 6 }]}>Stand in a corner, hold your phone level, and get as much of the room in as you can. Your designs will be saved here.</Text>
            <View style={{ aspectRatio: 4 / 3, marginTop: 20 }}>
              <Compare before={<RoomArt look="before" />} after={<RoomArt look={settings.style} />} afterLabel={styleOf(settings.style).name} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, gap: 12 }}>
              <Text style={[T.small, { flex: 1 }]}>Our sample room. Drag the handle.</Text>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/sample')}>
                <Text style={T.link}>Try every style</Text>
              </Pressable>
            </View>
          </>
        )}
        {!isPro && (aiReady || TEST_BUILD) ? (
          <Pressable accessibilityRole="button" onPress={() => (tap(), router.push('/paywall'))} style={st.pro}>
            <Text style={st.proTitle}>Roomlark Pro</Text>
            <Text style={st.proLine}>Unlimited AI redesigns in high resolution</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <View style={[st.foot, { paddingBottom: insets.bottom + 10 }]}>
        <Button label="Redesign a room" onPress={() => router.push('/new')} />
        <Text style={[T.small, { textAlign: 'center', marginTop: 7 }]}>{status}</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  brand: { fontFamily: F.display, fontSize: 21, letterSpacing: -0.3, color: C.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  card: { width: '48%', backgroundColor: C.surface, borderRadius: 6, overflow: 'hidden' },
  cardName: { fontFamily: F.heading, fontSize: 16, color: C.text },
  pro: { marginTop: 26, padding: 18, borderRadius: 12, backgroundColor: C.yellow },
  proTitle: { fontFamily: F.display, fontSize: 19, color: C.text },
  proLine: { fontFamily: F.medium, fontSize: 14, color: C.text, marginTop: 2 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
});
