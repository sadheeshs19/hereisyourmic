import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PencilRing, PoseArt } from '../components/PoseArt';
import { Button, Icon, IconButton, Row, T, tap } from '../components/ui';
import { CATEGORIES, Category, forYou, getPose, Pose, POSES, PRO_COUNT } from '../data/poses';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

type Tab = 'you' | Category | 'saved';
const TABS: { id: Tab; name: string }[] = [{ id: 'you', name: 'For you' }, ...CATEGORIES, { id: 'saved', name: 'Saved' }];

export default function Library() {
  const { data } = useStore();
  const { isPro } = usePro();
  const { width } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('you');

  const rows = useMemo(() => {
    const list =
      tab === 'you' ? forYou(data.quiz)
      : tab === 'saved' ? data.saved.map(getPose).filter((p): p is Pose => !!p)
      : POSES.filter(p => p.cat === tab);
    const out: Pose[][] = [];
    for (let i = 0; i < list.length; i += 3) out.push(list.slice(i, i + 3));
    return out;
  }, [tab, data.quiz, data.saved]);

  if (!data.onboarded) return <Redirect href="/quiz" />;
  const fw = Math.floor((width - 16 * 2 - 6 * 2 - 6 * 2) / 3);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: inset.top }}>
      <StatusBar style="dark" />
      <Row style={{ paddingLeft: 20, paddingRight: 10, paddingTop: 6 }}>
        <T k="title" accessibilityRole="header" style={{ flex: 1 }}>Poses</T>
        <IconButton name="gear" label="Settings" onPress={() => router.push('/settings')} />
      </Row>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 8 }}>
          {TABS.map(t => {
            const on = t.id === tab;
            return (
              <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { tap(); setTab(t.id); }} style={S.tab}>
                <T k="strong" color={on ? C.ink : C.mute}>{t.name}</T>
                <View style={{ height: 3, marginTop: 4, borderRadius: 2, backgroundColor: on ? C.wax : 'transparent' }} />
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        key={tab}
        data={rows}
        keyExtractor={r => r[0].id}
        initialNumToRender={4}
        contentContainerStyle={{ padding: 16, paddingTop: 6, paddingBottom: 120 + inset.bottom, gap: 10 }}
        ListEmptyComponent={
          <View style={{ paddingTop: 40, gap: 10, paddingHorizontal: 8 }}>
            <T k="head">Nothing circled yet</T>
            <T color={C.mute}>Open a pose and tap Save. It gets circled here, ready for your next shoot.</T>
            <Button label="Browse poses" onPress={() => setTab('you')} style={{ marginTop: 10 }} />
          </View>
        }
        ListFooterComponent={
          !isPro && tab !== 'saved' ? (
            <Pressable accessibilityRole="button" onPress={() => { tap(); router.push('/paywall'); }} style={S.upsell}>
              <T k="strong" style={{ flex: 1 }}>Unlock {PRO_COUNT} more poses</T>
              <Icon name="chevron" />
            </Pressable>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={S.strip}>
            {item.map(p => {
              const locked = !p.free && !isPro;
              const saved = data.saved.includes(p.id);
              return (
                <Pressable key={p.id} accessibilityRole="button"
                  accessibilityLabel={`${p.name}${locked ? ', Pro' : ''}${saved ? ', saved' : ''}`}
                  onPress={() => { tap(); router.push({ pathname: '/pose/[id]', params: { id: p.id } }); }}
                  style={({ pressed }) => ({ width: fw, opacity: pressed ? 0.8 : 1 })}>
                  <View style={{ backgroundColor: C.sheet, borderRadius: 2, overflow: 'hidden' }}><PoseArt id={p.id} width={fw} /></View>
                  {saved && <PencilRing width={fw} />}
                  <Row style={{ paddingTop: 5, gap: 4, minHeight: 23 }}>
                    <T k="small" color={C.onFilm} numberOfLines={1} maxFontSizeMultiplier={1.15} style={{ flex: 1, fontSize: 13, lineHeight: 17 }}>{p.name}</T>
                    {locked && <Icon name="lock" size={13} color={C.onFilm} />}
                  </Row>
                </Pressable>
              );
            })}
          </View>
        )}
      />
      <View style={[S.dock, { paddingBottom: Math.max(inset.bottom, 14) }]}>
        <Button label="Open camera" onPress={() => router.push('/camera')} />
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  tab: { paddingHorizontal: 8, minHeight: 44, justifyContent: 'center' },
  strip: { flexDirection: 'row', gap: 6, backgroundColor: C.film, borderRadius: 3, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 4 },
  upsell: { flexDirection: 'row', alignItems: 'center', minHeight: 60, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line, marginTop: 8, paddingHorizontal: 4 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, backgroundColor: C.paper, borderTopWidth: 1, borderColor: C.line },
});
