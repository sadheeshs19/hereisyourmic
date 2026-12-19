import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TabHeader } from '../components/header';
import { Check, Lock, Minus } from '../components/icons';
import { Bar, Card, Eyebrow, PlusBadge, tap } from '../components/ui';
import { usePro } from '../lib/pro';
import { Profile, ageWeeks } from '../lib/puppy';
import { FREE_SOCIAL_GROUPS, SOCIAL, SOCIAL_GOAL, SOCIAL_TOTAL } from '../lib/social';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function SocialTab({ profile }: { profile: Profile }) {
  const store = useStore();
  const { isPro } = usePro();
  const doneItems = SOCIAL.reduce((n, g) => n + g.items.filter(i => (store.social[i.id] ?? 0) >= SOCIAL_GOAL).length, 0);
  const weeks = ageWeeks(profile);
  const windowNote =
    weeks < 16
      ? `${profile.name} is in the best weeks for this, up to about 16 weeks old. Little and often.`
      : 'The early window is closing, but new good experiences still help a lot. Keep going gently.';

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <TabHeader eyebrow="Socialising checklist" title={`${doneItems} of ${SOCIAL_TOTAL}`} sub={windowNote} />
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Bar value={doneItems / SOCIAL_TOTAL} color={C.moss} track={C.line} />
        <Text style={s.how}>Tap an item each time {profile.name} meets it calmly. Three good meetings ticks it off. If they look scared, add distance and go slower.</Text>

        {SOCIAL.map((g, gi) => {
          const locked = gi >= FREE_SOCIAL_GROUPS && !isPro;
          const groupDone = g.items.filter(i => (store.social[i.id] ?? 0) >= SOCIAL_GOAL).length;
          return (
            <Card key={g.id}>
              <Pressable disabled={!locked} onPress={() => router.push('/paywall')} style={s.groupHead}>
                <View style={{ flex: 1 }}>
                  <Eyebrow>{g.title}</Eyebrow>
                  <Text style={s.hint}>{g.hint}</Text>
                </View>
                {locked ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PlusBadge />
                    <Lock size={16} color={C.faint} />
                  </View>
                ) : (
                  <Text style={s.count}>
                    {groupDone}/{g.items.length}
                  </Text>
                )}
              </Pressable>
              {g.items.map(item => {
                const n = store.social[item.id] ?? 0;
                const full = n >= SOCIAL_GOAL;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      if (locked) return router.push('/paywall');
                      tap();
                      store.bumpSocial(item.id, full ? -SOCIAL_GOAL : 1);
                    }}
                    style={({ pressed }) => [s.item, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={[s.label, locked && { color: C.faint }, full && { color: C.dim }]}>{item.label}</Text>
                    {n > 0 && !full && !locked ? (
                      <Pressable hitSlop={8} accessibilityLabel="One less" onPress={() => store.bumpSocial(item.id, -1)} style={s.minus}>
                        <Minus size={12} color={C.dim} />
                      </Pressable>
                    ) : null}
                    <View style={s.dots}>
                      {full ? (
                        <View style={[s.done]}>
                          <Check size={12} />
                        </View>
                      ) : (
                        Array.from({ length: SOCIAL_GOAL }).map((_, i) => <View key={i} style={[s.dot, i < n && { backgroundColor: C.moss, borderColor: C.moss }]} />)
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  how: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.dim },
  groupHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 6 },
  hint: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.dim, marginTop: 4 },
  count: { fontFamily: F.semi, fontSize: 13, color: C.dim },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderTopWidth: 1, borderTopColor: C.line, gap: 10 },
  label: { flex: 1, fontFamily: F.medium, fontSize: 15, color: C.text },
  minus: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 5, width: 58, justifyContent: 'flex-end' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.line },
  done: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.moss, alignItems: 'center', justifyContent: 'center' },
});
