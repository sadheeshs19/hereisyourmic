import React from 'react';
import { Pressable, View } from 'react-native';
import { useT } from '../lib/i18n';
import { useC } from '../lib/theme';
import { Row, tap, Txt } from './ui';

export const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
export const showDate = (s: string) => s.split('-').reverse().join('.');
const lastDay = (y: number, m: number) => new Date(y, m, 0).getDate();

/** Day, month and year steppers: no native picker needed, and it reads the same in every language. */
export function DatePick({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const C = useC();
  const { t } = useT();
  const [y, m, d] = value.split('-').map(Number);
  const now = new Date().getFullYear();
  const set = (ny: number, nm: number, nd: number) => {
    tap();
    onChange(iso(ny, nm, Math.min(nd, lastDay(ny, nm))));
  };
  const wrap = (v: number, max: number) => ((v - 1 + max) % max) + 1;
  const col = (label: string, val: string, step: (n: number) => void) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
      <Txt size={14} color={C.dim}>{label}</Txt>
      {[1, 0, -1].map(n =>
        n ? (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${label} ${n > 0 ? '+' : '−'}`} onPress={() => step(n)} style={({ pressed }) => ({ width: '100%', height: 48, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Txt de w="semi" size={22} color={C.act}>{n > 0 ? '+' : '−'}</Txt>
          </Pressable>
        ) : (
          <Txt key={n} de w="bold" size={30} style={{ marginVertical: 6 }}>{val}</Txt>
        ),
      )}
    </View>
  );
  return (
    <Row style={{ gap: 12 }}>
      {col(t.day, String(d).padStart(2, '0'), n => set(y, m, wrap(d + n, lastDay(y, m))))}
      {col(t.month, String(m).padStart(2, '0'), n => set(y, wrap(m + n, 12), d))}
      {col(t.year, String(y), n => set(Math.min(now + 2, Math.max(now, y + n)), m, d))}
    </Row>
  );
}
