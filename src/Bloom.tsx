import { memo, useMemo } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Petal } from './garden';
import type { Theme } from './theme';
import { useTheme } from './ui';

const GOLDEN = 137.508;

// A petal that starts at 0,0 and points up, `l` long and about half as wide.
function petalPath(l: number, w: number) {
  return `M0 0C${w} ${-l * 0.28} ${w} ${-l * 0.86} 0 ${-l}C${-w} ${-l * 0.86} ${-w} ${-l * 0.28} 0 0Z`;
}

type BloomProps = { petals: Petal[]; size: number; leaves?: boolean; label?: string; theme?: Theme };

// One petal per day, placed the way real flowers grow: each new petal opens in the
// middle and gently pushes the older ones outward.
export const Bloom = memo(function Bloom({ petals, size, leaves = true, label, theme }: BloomProps) {
  const current = useTheme();
  const t = theme ?? current;
  const R = 100;
  const n = petals.length;
  const shapes = useMemo(() => {
    const len = Math.max(27, Math.min(62, 250 / Math.sqrt(n + 3)));
    const reach = R - len - (leaves ? 8 : 1);
    return petals
      .map((kind, i) => {
        const age = n - 1 - i;
        const dist = n === 1 ? 0 : reach * Math.sqrt(age / (n - 1)) * Math.min(1, 0.18 + n / 14);
        return { kind, i, dist, len, angle: (i * GOLDEN) % 360 };
      })
      .sort((a, b) => b.dist - a.dist);
  }, [petals, n, leaves]);
  const fill = { period: t.petalPeriod, tended: t.petalTended, quiet: t.petalQuiet };
  const edge = t.dark ? 'rgba(30,15,24,0.35)' : 'rgba(59,18,36,0.13)';
  const outer = shapes.length ? shapes[0].dist + shapes[0].len : 40;
  const leafLen = Math.min(R - 1, Math.max(56, outer + 8));
  return (
    <Svg width={size} height={size} viewBox="-100 -100 200 200" accessible={Boolean(label)} accessibilityLabel={label} accessibilityRole="image">
      {leaves
        ? [18, 90, 162, 234, 306].map((a) => (
            <G key={a} rotation={a}>
              <Path d={petalPath(leafLen, leafLen * 0.24)} fill={t.leaf} />
            </G>
          ))
        : null}
      {shapes.map((p) => (
        <G key={p.i} rotation={p.angle}>
          <G y={-p.dist}>
            <Path d={petalPath(p.len, p.len * 0.56)} fill={fill[p.kind]} stroke={edge} strokeWidth={0.8} />
          </G>
        </G>
      ))}
      <Circle r={Math.max(5, Math.min(10, 34 / Math.sqrt(n + 6)))} fill={t.pollen} stroke={edge} strokeWidth={0.8} />
    </Svg>
  );
});

// The five feelings as one flower, from a closed bud to wide open. A bud is a resting flower, not a sad face.
const OPEN = [
  { petals: 3, spread: 30 },
  { petals: 4, spread: 84 },
  { petals: 5, spread: 150 },
  { petals: 6, spread: 230 },
  { petals: 8, spread: 315 },
];

export function MoodFlower({ level, size, color }: { level: 1 | 2 | 3 | 4 | 5; size: number; color: string }) {
  const t = useTheme();
  const { petals, spread } = OPEN[level - 1];
  const cy = level >= 4 ? 0 : 8;
  const order = Array.from({ length: petals }, (_, i) => -spread / 2 + (spread * i) / (petals - 1)).sort((a, b) => Math.abs(b) - Math.abs(a));
  return (
    <Svg width={size} height={size} viewBox="-24 -24 48 48">
      <Path d={`M0 ${cy}V23`} stroke={t.leaf} strokeWidth={2.4} strokeLinecap="round" />
      <G y={16}>
        <G rotation={62}>
          <Path d={petalPath(12, 4)} fill={t.leaf} />
        </G>
      </G>
      <G y={cy}>
        {order.map((a) => (
          <G key={a} rotation={a}>
            <Path d={petalPath(level >= 4 ? 17 : 21, 6.4)} fill={color} stroke={t.card} strokeWidth={0.9} />
          </G>
        ))}
        {level >= 3 ? <Circle r={3.4} fill={t.pollen} /> : null}
      </G>
    </Svg>
  );
}
