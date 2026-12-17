import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gear, Mark, Play, Plus } from '../components/icons';
import { IconButton, ProBadge, tap } from '../components/ui';
import { usePro } from '../lib/pro';
import { FREE_SCRIPT_LIMIT, newId, Script, useStore } from '../lib/store';
import { ago, readTime, wordCount } from '../lib/text';
import { C, F } from '../lib/theme';

export default function Library() {
  const insets = useSafeAreaInsets();
  const { scripts, settings } = useStore();
  const { isPro } = usePro();

  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const newScript = () => {
    if (!isPro && scripts.length >= FREE_SCRIPT_LIMIT) {
      router.push({ pathname: '/paywall', params: { from: 'limit' } });
      return;
    }
    router.push({ pathname: '/editor', params: { id: newId(), fresh: '1' } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <FlatList
        data={scripts}
        keyExtractor={s => s.id}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 120, paddingHorizontal: 20 }}
        ListHeaderComponent={
          <View>
            <View style={st.top}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Mark size={26} />
                <Text style={st.brand}>Glint</Text>
                {isPro ? <ProBadge /> : null}
              </View>
              <IconButton label="Settings" onPress={() => router.push('/settings')}>
                <Gear />
              </IconButton>
            </View>
            <Text style={st.h1}>Your scripts</Text>
            <Text style={st.lede}>Pick one, look at the lens, and talk. Your words keep pace with you.</Text>
            {!isPro ? (
              <Pressable
                onPress={() => {
                  tap();
                  router.push({ pathname: '/paywall', params: { from: 'banner' } });
                }}
              >
                <LinearGradient colors={['#2A1F10', '#1A1510']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.banner}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.bannerTitle}>Record with your script by the lens</Text>
                    <Text style={st.bannerSub}>Try Glint Pro free for 3 days</Text>
                  </View>
                  <View style={st.bannerCta}>
                    <Text style={st.bannerCtaText}>Try it</Text>
                  </View>
                </LinearGradient>
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item }) => <Row s={item} wpm={settings.wpm} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={<Text style={st.empty}>No scripts yet. Tap New script to write your first one.</Text>}
      />
      <LinearGradient colors={['transparent', C.bg]} style={[st.fabWrap, { paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
        <Pressable
          onPress={() => {
            tap();
            newScript();
          }}
          style={({ pressed }) => [st.fab, pressed && { transform: [{ scale: 0.97 }] }]}
        >
          <Plus />
          <Text style={st.fabText}>New script</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

function Row({ s, wpm }: { s: Script; wpm: number }) {
  const words = wordCount(s.body);
  const preview = s.body.replace(/\s+/g, ' ').trim();
  return (
    <Pressable
      onPress={() => {
        tap();
        router.push({ pathname: '/editor', params: { id: s.id } });
      }}
      style={({ pressed }) => [st.card, pressed && { backgroundColor: C.surface2 }]}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={st.cardTitle} numberOfLines={1}>
          {s.title || 'Untitled'}
        </Text>
        <Text style={st.cardBody} numberOfLines={2}>
          {preview || 'Empty script'}
        </Text>
        <Text style={st.meta}>
          {words} words · about {readTime(words, wpm)} · {ago(s.updatedAt)}
        </Text>
      </View>
      <Pressable
        accessibilityLabel={`Start ${s.title}`}
        hitSlop={8}
        onPress={() => {
          tap();
          router.push({ pathname: '/prompter', params: { id: s.id } });
        }}
        style={({ pressed }) => [st.go, pressed && { opacity: 0.8 }]}
      >
        <Play color={C.ink} size={13} />
      </Pressable>
    </Pressable>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 },
  brand: { color: C.text, fontFamily: F.serif, fontSize: 24, letterSpacing: -0.3 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 38, letterSpacing: -0.8, lineHeight: 44 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 20 },
  banner: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, padding: 16, marginBottom: 22, borderWidth: 1, borderColor: '#3B2C14' },
  bannerTitle: { color: C.text, fontFamily: F.semi, fontSize: 15 },
  bannerSub: { color: C.glint, fontFamily: F.medium, fontSize: 13, marginTop: 3 },
  bannerCta: { backgroundColor: C.glint, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  bannerCtaText: { color: C.ink, fontFamily: F.semi, fontSize: 13 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.line },
  cardTitle: { color: C.text, fontFamily: F.semi, fontSize: 17 },
  cardBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 4 },
  meta: { color: C.faint, fontFamily: F.medium, fontSize: 12, marginTop: 10 },
  go: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.glint, alignItems: 'center', justifyContent: 'center' },
  empty: { color: C.faint, fontFamily: F.body, fontSize: 15, textAlign: 'center', marginTop: 40 },
  fabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 40, alignItems: 'center' },
  fab: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.glint, paddingHorizontal: 26, height: 56, borderRadius: 28 },
  fabText: { color: C.ink, fontFamily: F.semi, fontSize: 16 },
});
