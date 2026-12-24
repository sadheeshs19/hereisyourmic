/* eslint-disable react-hooks/refs -- the touch handler is made once and reads the latest pen from refs, so a stroke never restarts mid-line */
import { useRef, useState } from 'react';
import { PanResponder, Pressable, View } from 'react-native';
import type { Stroke } from '../lib/rules.ts';
import { IconBtn, Strokes, tap, useTheme } from './ui';

const INKS: [string, string][] = [['#45102B', 'Dark ink'], ['#A3174F', 'Raspberry'], ['#0F5E73', 'Sea blue'], ['#E08A00', 'Marigold'], ['#3A8A3F', 'Leaf green'], ['#8A5BD6', 'Violet']];
export function useDrawing() { return useState<Stroke[]>([]); }

export function DrawPad({ strokes, onChange }: { strokes: Stroke[]; onChange: (f: (s: Stroke[]) => Stroke[]) => void }) {
  const t = useTheme();
  const [ink, setInk] = useState(INKS[1][0]);
  const [w, setW] = useState(14);
  const [now, setNow] = useState<Stroke | null>(null);
  const live = useRef({ ink, w, size: 1, stroke: null as Stroke | null });
  live.current.ink = ink; live.current.w = w;
  const change = useRef(onChange); change.current = onChange;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { const l = live.current; l.stroke = { c: l.ink, w: l.w, p: point(e.nativeEvent, l.size) }; setNow(l.stroke); },
    onPanResponderMove: (e) => {
      const l = live.current; if (!l.stroke) return;
      const [x, y] = point(e.nativeEvent, l.size); const p = l.stroke.p;
      // Small steps are skipped so drawings stay light enough for the widget.
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 7 || p.length > 1200) return;
      l.stroke = { ...l.stroke, p: [...p, x, y] }; setNow(l.stroke);
    },
    onPanResponderRelease: () => finish(), onPanResponderTerminate: () => finish(),
  })).current;
  const finish = () => { const d = live.current.stroke; live.current.stroke = null; setNow(null); if (d) change.current((s) => [...s, d]); };
  return (
    <View>
      <View {...pan.panHandlers} accessible accessibilityLabel="Drawing area" onLayout={(e) => { live.current.size = e.nativeEvent.layout.width; }}
        style={{ width: '100%', aspectRatio: 1, backgroundColor: t.paper, borderRadius: 6, overflow: 'hidden' }}>
        <View pointerEvents="none"><Strokes strokes={now ? [...strokes, now] : strokes} size="100%" dark={t.dark} /></View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
        {INKS.map(([c, name]) => (
          <Pressable key={c} accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked: ink === c }} onPress={() => { tap(); setInk(c); }} hitSlop={6}
            style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: ink === c ? t.text : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c, borderWidth: t.dark ? 1 : 0, borderColor: t.text }} />
          </Pressable>
        ))}
        {[14, 34].map((n) => (
          <Pressable key={n} accessibilityRole="radio" accessibilityLabel={n === 14 ? 'Thin pen' : 'Thick pen'} accessibilityState={{ checked: w === n }} onPress={() => { tap(); setW(n); }} hitSlop={6}
            style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: w === n ? t.text : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 20, height: n / 3.4, borderRadius: 6, backgroundColor: t.text }} />
          </Pressable>
        ))}
        <IconBtn name="undo" label="Undo last line" disabled={!strokes.length} onPress={() => onChange((s) => s.slice(0, -1))} />
      </View>
    </View>
  );
}
const point = (e: { locationX: number; locationY: number }, size: number) => [e.locationX, e.locationY].map((v) => Math.max(0, Math.min(1000, Math.round((v / size) * 1000))));
