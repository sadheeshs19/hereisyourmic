import { useState, type ReactNode } from 'react';
import { LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bloom, MoodFlower } from '../Bloom';
import type { Slot } from '../data/meals';
import { currentBloom } from '../garden';
import { Icon } from '../icons';
import { FREE_ITEMS, PLAN_ITEMS, planFor } from '../plan';
import { usePurchases } from '../purchases';
import { dayKey, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Card, StatusShield, tap, useReduceMotion, useTheme } from '../ui';
import { MOODS, MOOD_REPLY, greeting, sisterNote } from '../voice';

const SLOT_NAME: Record<Slot, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

function SectionTitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 22, lineHeight: 29, color: t.ink, marginTop: 30, marginBottom: 12 }}>
      {children}
    </Text>
  );
}

type RowProps = {
  first?: boolean;
  label: string;
  title: string;
  why: string;
  on: boolean;
  onTick: () => void;
  open?: boolean;
  onOpen?: () => void;
  onSwap?: () => void;
  swapText?: string;
  openText?: string;
  children?: ReactNode;
};

function PlanRow({ first, label, title, why, on, onTick, open, onOpen, onSwap, swapText = 'Swap', openText = 'Recipe', children }: RowProps) {
  const t = useTheme();
  return (
    <View style={[styles.row, first ? null : { borderTopWidth: 1, borderColor: t.line }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        accessibilityLabel={`${label}, ${title}`}
        hitSlop={12}
        onPress={() => {
          tap();
          onTick();
        }}
        style={[styles.check, { borderColor: on ? t.leaf : t.faint, backgroundColor: on ? t.leaf : 'transparent' }]}
      >
        {on ? <Icon name="check" size={18} color={t.card} /> : null}
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.faint }}>{label}</Text>
        <Text style={{ fontFamily: FONTS.bold, fontSize: 17, lineHeight: 23, color: t.ink, marginTop: 1 }}>{title}</Text>
        <Body style={{ fontSize: 14, lineHeight: 20, marginTop: 2 }}>{why}</Body>
        {open ? <View style={{ marginTop: 12 }}>{children}</View> : null}
        {onOpen || onSwap ? (
          <View style={styles.actions}>
            {onOpen ? (
              <Pressable accessibilityRole="button" hitSlop={10} onPress={onOpen}>
                <Text style={{ fontFamily: FONTS.bold, color: t.accent, fontSize: 14 }}>{open ? 'Close' : openText}</Text>
              </Pressable>
            ) : null}
            {onSwap ? (
              <Pressable accessibilityRole="button" hitSlop={10} onPress={onSwap} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon name="swap" size={15} color={t.soft} />
                <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 14 }}>{swapText}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function Today({ openPaywall, goLog }: { openPaywall: (reason?: string) => void; goLog: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const still = useReduceMotion();
  const { s, update, setLog, toggleDone, setWater, swap } = useStore();
  const { isPremium } = usePurchases();
  const [open, setOpen] = useState<string | null>(null);
  const [heroH, setHeroH] = useState(400);
  const [past, setPast] = useState(false); // scrolled beyond the garden bed
  const today = dayKey();
  const plan = planFor(s, today);
  const done = s.done[today] ?? [];
  const lighter = Boolean(s.lighter[today]);
  const items: string[] = lighter ? ['habit'] : isPremium ? [...PLAN_ITEMS] : FREE_ITEMS;
  const tended = items.filter((i) => done.includes(i)).length;
  const allDone = tended === items.length;
  const water = s.water[today] ?? 0;
  const bloom = currentBloom(s, today);
  const mood = s.logs[today]?.mood;

  const toggleOpen = (id: string) => {
    tap();
    if (!still) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(open === id ? null : id);
  };
  const setLighter = (on: boolean) => {
    tap();
    if (!still) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    update({ lighter: { ...s.lighter, [today]: on } });
  };

  const mealRow = (slot: Slot, first?: boolean) => {
    const meal = plan.meals[slot];
    return (
      <PlanRow
        key={slot}
        first={first}
        label={`${SLOT_NAME[slot]}, ${meal.mins} min`}
        title={meal.name}
        why={meal.why}
        on={done.includes(slot)}
        onTick={() => toggleDone(today, slot)}
        open={open === slot}
        onOpen={() => toggleOpen(slot)}
        onSwap={() => {
          tap();
          if (isPremium) swap(today, slot);
          else openPaywall('Swap any meal you don\u2019t fancy');
        }}
        swapText={isPremium ? 'Swap' : 'Swap with Plus'}
      >
        {meal.items.map((x) => (
          <Body key={x} style={{ fontSize: 15 }}>
            {'\u2022'}  {x}
          </Body>
        ))}
        <View style={{ height: 10 }} />
        {meal.steps.map((x, i) => (
          <Body key={x} style={{ fontSize: 15, marginBottom: 4 }}>
            {i + 1}.  {x}
          </Body>
        ))}
      </PlanRow>
    );
  };

  const habitRow = (first?: boolean) => (
    <PlanRow first={first} label="One small habit" title={plan.habit.text} why={plan.habit.why} on={done.includes('habit')} onTick={() => toggleDone(today, 'habit')} />
  );

  return (
    <>
    <ScrollView
      style={{ backgroundColor: t.paper }}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={(e) => setPast(e.nativeEvent.contentOffset.y > heroH - inset.top)}
    >
      {/* Garden bed. The extra block keeps the colour going when the page is pulled down. */}
      <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: t.hero }} />
      <View onLayout={(e) => setHeroH(e.nativeEvent.layout.height)} style={[styles.hero, { backgroundColor: t.hero, paddingTop: inset.top + 14 }]}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: t.soft }}>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 32, lineHeight: 40, color: t.ink, marginTop: 2 }}>
          {greeting(s.name)}
        </Text>
        <Body style={{ color: t.ink, marginTop: 4 }}>{sisterNote(s, today)}</Body>
        <Pressable accessibilityRole="button" accessibilityHint="Opens your check-in" onPress={goLog} style={{ alignItems: 'center', marginTop: 10 }}>
          <Bloom petals={bloom.petals} size={236} label={`Your cycle flower, ${bloom.count} petals`} />
          <Text style={{ fontFamily: FONTS.display, fontSize: 21, lineHeight: 28, color: t.ink, marginTop: 8 }}>
            {bloom.day ? `${bloom.estimated ? 'About day' : 'Cycle day'} ${bloom.day}` : 'Your flower has started'}
          </Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.soft, marginTop: 1 }}>
            {bloom.day ? 'One petal a day, for as long as it takes' : 'Log a period day whenever one comes'}
          </Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Card style={{ marginTop: -26 }}>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.bold, fontSize: 17, color: t.ink }}>
            {mood ? MOOD_REPLY[mood] : 'How are you, really?'}
          </Text>
          <View style={styles.moods}>
            {MOODS.map(([n, name]) => {
              const on = mood === n;
              return (
                <Pressable
                  key={n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={name}
                  onPress={() => {
                    tap();
                    setLog(today, { mood: n });
                  }}
                  style={[styles.mood, { backgroundColor: on ? t.hero : 'transparent' }]}
                >
                  <View style={{ opacity: !mood || on ? 1 : 0.45 }}>
                    <MoodFlower level={n} size={46} color={t.petalTended} />
                  </View>
                  <Text style={{ fontFamily: on ? FONTS.bold : FONTS.medium, fontSize: 13, color: on ? t.ink : t.soft, marginTop: 4 }}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
          {mood ? (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={goLog} style={{ marginTop: 12, alignSelf: 'flex-start' }}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.accent }}>Add sleep, energy or your period</Text>
            </Pressable>
          ) : null}
        </Card>

        <SectionTitle>{allDone ? 'That\u2019s today tended' : lighter ? 'Just this one' : 'Today\u2019s ritual'}</SectionTitle>
        <Card style={{ paddingVertical: 4 }}>
          {lighter ? (
            habitRow(true)
          ) : (
            <>
              {mealRow('breakfast', true)}
              {isPremium ? (
                <>
                  {mealRow('lunch')}
                  {mealRow('dinner')}
                  {mealRow('snack')}
                  <PlanRow
                    label={`${plan.move.kind}, ${plan.move.mins} min`}
                    title={plan.move.name}
                    why={plan.move.why}
                    on={done.includes('move')}
                    onTick={() => toggleDone(today, 'move')}
                    open={open === 'move'}
                    onOpen={() => toggleOpen('move')}
                    openText="Steps"
                    onSwap={() => {
                      tap();
                      swap(today, 'move');
                    }}
                    swapText="Try another"
                  >
                    {plan.move.steps.map((x, i) => (
                      <Body key={x} style={{ fontSize: 15, marginBottom: 4 }}>
                        {i + 1}.  {x}
                      </Body>
                    ))}
                  </PlanRow>
                </>
              ) : null}
              {habitRow()}
            </>
          )}
        </Card>
        {allDone && !lighter ? null : (
          <Pressable accessibilityRole="button" hitSlop={6} onPress={() => setLighter(!lighter)} style={styles.lighter}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.soft, textAlign: 'center' }}>{lighter ? 'Bring back the full plan' : 'Hard day? Make today lighter'}</Text>
          </Pressable>
        )}

        {!isPremium && !lighter ? (
          <View style={[styles.plus, { backgroundColor: t.hero }]}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, lineHeight: 27, color: t.ink }}>Also planned for you today</Text>
            <View style={{ marginTop: 10, marginBottom: 16, gap: 8 }}>
              {(
                [
                  ['meal', 'Lunch', plan.meals.lunch.name],
                  ['meal', 'Dinner', plan.meals.dinner.name],
                  ['move', 'Movement', plan.move.name],
                ] as const
              ).map(([icon, k, v]) => (
                <View key={k} style={{ flexDirection: 'row', gap: 10 }}>
                  <Icon name={icon} size={20} color={t.ink} />
                  <Text style={{ flex: 1, fontFamily: FONTS.body, fontSize: 15, lineHeight: 20, color: t.ink }}>
                    <Text style={{ fontFamily: FONTS.bold }}>{k}: </Text>
                    {v}
                  </Text>
                </View>
              ))}
            </View>
            <Button title="See Ovella Plus" onPress={() => openPaywall()} />
          </View>
        ) : null}

        <SectionTitle>Water</SectionTitle>
        <Card>
          <View style={styles.water}>
            {Array.from({ length: 8 }).map((_, i) => {
              const on = i < water;
              return (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`${i + 1} glasses of water`}
                  hitSlop={{ top: 8, bottom: 8, left: 3, right: 3 }}
                  onPress={() => {
                    tap();
                    setWater(today, water === i + 1 ? i : i + 1);
                  }}
                  style={[styles.glass, { borderColor: on ? t.petalTended : t.line, backgroundColor: on ? t.petalTended : t.paper }]}
                />
              );
            })}
          </View>
          <Body style={{ fontSize: 14, marginTop: 10 }}>{water ? `${water} ${water === 1 ? 'glass' : 'glasses'} so far` : 'Tap a glass each time you have one'}</Body>
        </Card>

        <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 28, textAlign: 'center', lineHeight: 18 }}>
          Ovella is for general wellness and is not medical advice. Talk to your doctor about your health.
        </Text>
      </View>
    </ScrollView>
    <StatusShield color={past ? t.paper : t.hero} />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 50, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  moods: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, marginHorizontal: -8 },
  mood: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 18 },
  row: { flexDirection: 'row', gap: 14, paddingVertical: 16 },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  actions: { flexDirection: 'row', gap: 22, marginTop: 10 },
  lighter: { minHeight: 48, justifyContent: 'center', marginTop: 4 },
  plus: { borderRadius: 28, padding: 20, marginTop: 14 },
  water: { flexDirection: 'row', justifyContent: 'space-between' },
  glass: { width: 30, height: 40, borderWidth: 1.5, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderBottomLeftRadius: 13, borderBottomRightRadius: 13 },
});
