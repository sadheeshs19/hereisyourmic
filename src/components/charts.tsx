import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fmt } from '../lib/nutrition';
import { C, F } from '../lib/theme';

// Ring that fills as the day's calories add up; shows what is left in the middle.
export function CalorieRing({ eaten, goal, size = 190 }: { eaten: number; goal: number; size?: number }) {
  const stroke = 16;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const pct = goal > 0 ? Math.min(1, eaten / goal) : 0;
  const left = Math.round(goal - eaten);
  const over = left < 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.surface2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={over ? C.tomatoDeep : C.tomato}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${len} ${len}`}
          strokeDashoffset={len * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={s.big}>{fmt(Math.abs(left))}</Text>
      <Text style={s.small}>{over ? 'kcal de más' : 'kcal restantes'}</Text>
    </View>
  );
}

export function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <View style={{ flex: 1 }}>
      <Text style={s.mLabel}>{label}</Text>
      <View style={s.track}>
        <View style={[s.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={s.mValue}>
        {Math.round(value)}
        <Text style={s.mGoal}> / {goal} g</Text>
      </Text>
    </View>
  );
}

export function MacroChips({ protein, carbs, fat }: { protein: number; carbs: number; fat: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      <Chip color={C.protein} text={`P ${Math.round(protein)}g`} />
      <Chip color={C.carbs} text={`C ${Math.round(carbs)}g`} />
      <Chip color={C.fat} text={`G ${Math.round(fat)}g`} />
    </View>
  );
}

function Chip({ color, text }: { color: string; text: string }) {
  return (
    <View style={s.chip}>
      <View style={[s.dot, { backgroundColor: color }]} />
      <Text style={s.chipText}>{text}</Text>
    </View>
  );
}

// Simple bar chart for the last 7 days against the daily goal.
export function WeekBars({ days, goal }: { days: { label: string; kcal: number; today?: boolean }[]; goal: number }) {
  const max = Math.max(goal * 1.25, ...days.map(d => d.kcal), 1);
  return (
    <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
      {days.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
          <View
            style={{
              width: '100%',
              height: `${Math.max(3, (d.kcal / max) * 82)}%`,
              borderRadius: 8,
              backgroundColor: d.kcal > goal * 1.05 ? C.tomatoDeep : d.today ? C.tomato : '#F2B9A6',
            }}
          />
          <Text style={[s.barLabel, d.today && { color: C.text, fontFamily: F.semi }]}>{d.label}</Text>
        </View>
      ))}
      <View pointerEvents="none" style={[s.goalLine, { bottom: 22 + ((goal / max) * 82 * (150 - 22)) / 100 }]} />
    </View>
  );
}

const s = StyleSheet.create({
  big: { color: C.text, fontFamily: F.display, fontSize: 40, letterSpacing: -1 },
  small: { color: C.dim, fontFamily: F.medium, fontSize: 13, marginTop: -2 },
  mLabel: { color: C.dim, fontFamily: F.medium, fontSize: 12, marginBottom: 6 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.surface2, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  mValue: { color: C.text, fontFamily: F.semi, fontSize: 14, marginTop: 6 },
  mGoal: { color: C.faint, fontFamily: F.body, fontSize: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  chipText: { color: C.text, fontFamily: F.medium, fontSize: 12 },
  barLabel: { color: C.faint, fontFamily: F.medium, fontSize: 11, marginTop: 6, height: 16 },
  goalLine: { position: 'absolute', left: 0, right: 0, height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.dim, opacity: 0.5 },
});
