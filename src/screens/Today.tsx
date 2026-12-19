import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Meal, Slot } from '../data/meals';
import { FREE_ITEMS, PLAN_ITEMS, SLOTS, planFor } from '../plan';
import { usePurchases } from '../purchases';
import { cycleInfo, dayKey, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Card, Label, tap, useTheme } from '../ui';

const SLOT_NAME: Record<Slot, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export function Today({ openPaywall, goLog }: { openPaywall: (reason?: string) => void; goLog: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, toggleDone, setWater, swap } = useStore();
  const { isPremium } = usePurchases();
  const [open, setOpen] = useState<string | null>(null);
  const today = dayKey();
  const plan = planFor(s, today);
  const done = s.done[today] ?? [];
  const items = isPremium ? [...PLAN_ITEMS] : FREE_ITEMS;
  const count = items.filter((i) => done.includes(i)).length;
  const water = s.water[today] ?? 0;
  const cycle = cycleInfo(s, today);
  const logged = Boolean(s.logs[today]);
  const locked = (id: string) => !isPremium && !FREE_ITEMS.includes(id);

  const Check = ({ id }: { id: string }) => {
    const on = done.includes(id);
    return (
      <Pressable
        accessibilityLabel={on ? 'Mark not done' : 'Mark done'}
        hitSlop={10}
        onPress={() => {
          tap();
          toggleDone(today, id);
        }}
        style={[styles.check, { borderColor: on ? t.leaf : t.line, backgroundColor: on ? t.leaf : 'transparent' }]}
      >
        {on ? <Text style={{ color: t.paper, fontSize: 15, fontFamily: FONTS.bold }}>{'\u2713'}</Text> : null}
      </Pressable>
    );
  };

  const MealCard = ({ slot, meal }: { slot: Slot; meal: Meal }) => {
    const id = slot;
    const isOpen = open === id;
    if (locked(id)) {
      return (
        <Pressable onPress={() => openPaywall('Unlock your full daily plan')}>
          <Card style={{ marginBottom: 12, opacity: 0.9 }}>
            <Label>{SLOT_NAME[slot]}</Label>
            <Text style={{ fontFamily: FONTS.display, fontSize: 19, color: t.faint, marginTop: 6 }}>{'\u{1F512}'}  Part of Ovella Plus</Text>
          </Card>
        </Pressable>
      );
    }
    return (
      <Card style={{ marginBottom: 12 }}>
        <Pressable
          onPress={() => {
            tap();
            setOpen(isOpen ? null : id);
          }}
          style={styles.rowTop}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Label>{`${SLOT_NAME[slot]} \u00B7 ${meal.mins} min`}</Label>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: t.ink, marginTop: 6 }}>{meal.name}</Text>
            <Body style={{ fontSize: 14, marginTop: 4 }}>{meal.why}</Body>
          </View>
          <Check id={id} />
        </Pressable>
        {isOpen ? (
          <View style={{ marginTop: 12 }}>
            <Label style={{ marginBottom: 6 }}>You need</Label>
            {meal.items.map((x) => (
              <Body key={x} style={{ fontSize: 14 }}>
                {'\u2022'}  {x}
              </Body>
            ))}
            <Label style={{ marginTop: 12, marginBottom: 6 }}>How</Label>
            {meal.steps.map((x, i) => (
              <Body key={x} style={{ fontSize: 14 }}>
                {i + 1}.  {x}
              </Body>
            ))}
          </View>
        ) : null}
        <View style={styles.actions}>
          <Pressable onPress={() => setOpen(isOpen ? null : id)}>
            <Text style={{ fontFamily: FONTS.medium, color: t.accent, fontSize: 13 }}>{isOpen ? 'Hide recipe' : 'See recipe'}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              tap();
              if (!isPremium) openPaywall('Swap any meal you don\u2019t fancy');
              else swap(today, slot);
            }}
          >
            <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 13 }}>{'\u21BB'} Swap</Text>
          </Pressable>
        </View>
      </Card>
    );
  };

  return (
    <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Label>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Label>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: t.ink, marginTop: 6, letterSpacing: -0.6 }}>
        {greeting()}
        {s.name ? `, ${s.name}` : ''}
      </Text>

      <View style={styles.topRow}>
        <Pressable onPress={goLog} style={[styles.pill, { backgroundColor: t.card, borderColor: t.line }]}>
          <View style={[styles.dot, { backgroundColor: t.blood }]} />
          <Text style={{ fontFamily: FONTS.medium, color: t.ink, fontSize: 13 }}>
            {cycle.day ? `${cycle.estimated ? 'About day' : 'Cycle day'} ${cycle.day}` : 'Log your period'}
          </Text>
        </Pressable>
        <View style={[styles.pill, { backgroundColor: t.card, borderColor: t.line }]}>
          <Text style={{ fontFamily: FONTS.medium, color: t.ink, fontSize: 13 }}>
            {count} of {items.length} done
          </Text>
        </View>
      </View>

      <View style={[styles.bar, { backgroundColor: t.line }]}>
        <View style={{ width: `${(count / items.length) * 100}%`, height: '100%', borderRadius: 4, backgroundColor: t.leaf }} />
      </View>

      {!logged ? (
        <Pressable onPress={goLog} style={[styles.logCta, { backgroundColor: t.ink }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 18, color: t.paper }}>How do you feel today?</Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.paper, opacity: 0.75, marginTop: 2 }}>A 10-second check-in helps you spot patterns.</Text>
          </View>
          <Text style={{ color: t.paper, fontSize: 22 }}>{'\u203A'}</Text>
        </Pressable>
      ) : null}

      <Label style={{ marginTop: 24, marginBottom: 10 }}>Today’s meals</Label>
      {SLOTS.map((slot) => (
        <MealCard key={slot} slot={slot} meal={plan.meals[slot]} />
      ))}

      <Label style={{ marginTop: 12, marginBottom: 10 }}>Gentle movement</Label>
      {locked('move') ? (
        <Pressable onPress={() => openPaywall('Unlock daily movement')}>
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 19, color: t.faint }}>{'\u{1F512}'}  Part of Ovella Plus</Text>
          </Card>
        </Pressable>
      ) : (
        <Card style={{ marginBottom: 12 }}>
          <Pressable onPress={() => setOpen(open === 'move' ? null : 'move')} style={styles.rowTop}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Label>{`${plan.move.kind} \u00B7 ${plan.move.mins} min`}</Label>
              <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: t.ink, marginTop: 6 }}>{plan.move.name}</Text>
              <Body style={{ fontSize: 14, marginTop: 4 }}>{plan.move.why}</Body>
            </View>
            <Check id="move" />
          </Pressable>
          {open === 'move'
            ? plan.move.steps.map((x, i) => (
                <Body key={x} style={{ fontSize: 14, marginTop: i === 0 ? 12 : 0 }}>
                  {i + 1}.  {x}
                </Body>
              ))
            : null}
          <View style={styles.actions}>
            <Pressable onPress={() => setOpen(open === 'move' ? null : 'move')}>
              <Text style={{ fontFamily: FONTS.medium, color: t.accent, fontSize: 13 }}>{open === 'move' ? 'Hide steps' : 'See steps'}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                tap();
                swap(today, 'move');
              }}
            >
              <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 13 }}>{'\u21BB'} Something easier</Text>
            </Pressable>
          </View>
        </Card>
      )}

      <Label style={{ marginTop: 12, marginBottom: 10 }}>Today’s small habit</Label>
      <Card style={{ marginBottom: 12 }}>
        <View style={styles.rowTop}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: t.ink }}>{plan.habit.text}</Text>
            <Body style={{ fontSize: 14, marginTop: 4 }}>{plan.habit.why}</Body>
          </View>
          <Check id="habit" />
        </View>
      </Card>

      <Label style={{ marginTop: 12, marginBottom: 10 }}>Water</Label>
      <Card>
        <View style={styles.water}>
          {Array.from({ length: 8 }).map((_, i) => {
            const on = i < water;
            return (
              <Pressable
                key={i}
                accessibilityLabel={`${i + 1} glasses`}
                onPress={() => {
                  tap();
                  setWater(today, water === i + 1 ? i : i + 1);
                }}
                style={[styles.glass, { borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : 'transparent' }]}
              />
            );
          })}
        </View>
        <Body style={{ fontSize: 13, marginTop: 10 }}>{water} of 8 glasses</Body>
      </Card>

      <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint, marginTop: 24, textAlign: 'center', lineHeight: 17 }}>
        Ovella is for general wellness and is not medical advice.{'\n'}Talk to your doctor about your health.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 14 },
  logCta: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, padding: 18, marginTop: 18 },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start' },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  water: { flexDirection: 'row', justifyContent: 'space-between' },
  glass: { width: 28, height: 38, borderRadius: 8, borderWidth: 2 },
});
