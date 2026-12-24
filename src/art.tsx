import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// The lit part of a moon, p from 0 (new) to 1 (full). Tilted so the crescent
// cradles upward, the way the app icon does.
function litPath(r: number, p: number) {
  const k = r * (1 - 2 * p);
  return `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${Math.abs(k)} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r} Z`;
}

export function Moon({ size, p, lit, shade, ring }: { size: number; p: number; lit: string; shade?: string; ring?: string }) {
  const r = 46;
  const shown = Math.min(1, Math.max(0, p));
  return (
    <Svg width={size} height={size} viewBox="-50 -50 100 100">
      <Circle r={r} fill={shade ?? 'none'} stroke={ring ?? 'none'} strokeWidth={ring ? 3 : 0} />
      {shown >= 0.995 ? <Circle r={r} fill={lit} /> : shown > 0 ? <Path d={litPath(r, shown)} fill={lit} rotation={135} /> : null}
    </Svg>
  );
}

const STAR = Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI / 8) * i - Math.PI / 2;
  const rr = i % 2 ? 4.4 : 10;
  return `${(rr * Math.cos(a)).toFixed(2)} ${(rr * Math.sin(a)).toFixed(2)}`;
}).join(' L');

/** The eight-point star from the app icon. */
export function Star({ size = 12, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="-10 -10 20 20">
      <Path d={`M${STAR} Z`} fill={color} />
    </Svg>
  );
}

const ARCH = 'M6 238 V112 C6 66 58 48 100 6 C142 48 194 66 194 112 V238 Z';
const ARCH_IN = 'M14 231 V114 C14 73 62 55 100 17 C138 55 186 73 186 114 V231 Z';

/** A window onto the sky. The moon inside fills as she reads. */
export function ArchWindow({ width, sky, p, gold, moon }: { width: number; sky: [string, string, string]; p: number; gold: string; moon: string }) {
  const id = useId().replace(/:/g, '');
  const height = width * 1.22;
  const r = 40;
  return (
    <Svg width={width} height={height} viewBox="0 0 200 244">
      <Defs>
        <LinearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={sky[0]} />
          <Stop offset="0.6" stopColor={sky[1]} />
          <Stop offset="1" stopColor={sky[2]} />
        </LinearGradient>
        <ClipPath id={`c${id}`}>
          <Path d={ARCH_IN} />
        </ClipPath>
      </Defs>
      <Path d={ARCH_IN} fill={`url(#g${id})`} />
      <G clipPath={`url(#c${id})`}>
        <Circle cx="100" cy="122" r="66" fill={moon} opacity={0.05} />
        <Circle cx="100" cy="122" r="53" fill={moon} opacity={0.06} />
        {/* far hills, just enough to give the moon somewhere to rise from */}
        <Path d="M0 212 C40 190 70 206 104 196 C140 186 168 200 200 190 V244 H0 Z" fill={sky[0]} opacity={0.45} />
        <Path d="M0 226 C50 212 96 226 200 210 V244 H0 Z" fill={sky[0]} opacity={0.75} />
      </G>
      <G x={100} y={122}>
        <Circle r={r} fill={sky[0]} opacity={0.55} />
        {p >= 0.995 ? <Circle r={r} fill={moon} /> : <Path d={litPath(r, Math.max(0.09, p))} fill={moon} rotation={135} />}
      </G>
      <G x={150} y={92} scale={0.62}>
        <Path d={`M${STAR} Z`} fill={gold} />
      </G>
      <G x={56} y={104} scale={0.3}>
        <Path d={`M${STAR} Z`} fill={gold} />
      </G>
      <Path d={ARCH} fill="none" stroke={gold} strokeWidth={1.4} />
      <Path d={ARCH_IN} fill="none" stroke={gold} strokeWidth={0.7} opacity={0.6} />
    </Svg>
  );
}

export type IconName = 'today' | 'read' | 'explore' | 'journal' | 'you' | 'sun' | 'moon' | 'leaf' | 'close' | 'check' | 'lock';

export function Icon({ name, size = 24, color, filled }: { name: IconName; size?: number; color: string; filled?: boolean }) {
  const line = { stroke: color, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const f = filled ? color : 'none';
  return (
    <View accessible={false} importantForAccessibility="no">
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {name === 'today' ? <Path {...line} fill={f} d="M4 21 V11.5 C4 7.5 8.5 6 12 2.5 C15.5 6 20 7.5 20 11.5 V21 Z" /> : null}
        {name === 'read' ? (
          <>
            <Path {...line} d="M12 6.5 C9.5 4.6 6 4.4 3 5.2 V18.6 C6 17.8 9.5 18 12 20 C14.5 18 18 17.8 21 18.6 V5.2 C18 4.4 14.5 4.6 12 6.5 Z" fill={f} />
            <Path {...line} stroke={filled ? 'transparent' : color} d="M12 6.5 V20" />
          </>
        ) : null}
        {name === 'explore' ? (
          <G x={12} y={12}>
            <Path {...line} fill={f} d={`M${STAR} Z`} strokeWidth={1.5} />
          </G>
        ) : null}
        {name === 'journal' ? (
          <>
            <Path {...line} fill={f} d="M20 3.5 C12 4 7 8.5 6 16.5 C12 16.8 18.5 13 20 3.5 Z" />
            <Path {...line} d="M6 16.5 L3.5 21" />
          </>
        ) : null}
        {name === 'you' ? (
          <>
            <Circle {...line} fill={f} cx="12" cy="8" r="4" />
            <Path {...line} fill={f} d="M4.5 20.5 C5 16 8 14.5 12 14.5 C16 14.5 19 16 19.5 20.5 Z" />
          </>
        ) : null}
        {name === 'sun' ? (
          <>
            <Path {...line} d="M7 17 A5 5 0 0 1 17 17" />
            <Path {...line} d="M2.5 17 H21.5 M12 8.5 V5.5 M5.6 11 L3.6 9 M18.4 11 L20.4 9 M7 20.5 H17" />
          </>
        ) : null}
        {name === 'moon' ? <Path {...line} fill={f} d="M9 3.5 A9 9 0 1 0 20.5 15 A8 8 0 0 1 9 3.5 Z" /> : null}
        {name === 'leaf' ? (
          <>
            <Path {...line} d="M12 21 V11" />
            <Path {...line} fill={f} d="M12 12 C6.5 12 4.5 8.5 4.5 4.5 C9 4.5 12 7 12 12 Z M12 15 C12 11 14.5 8.5 19.5 8.5 C19.5 12.5 17 15 12 15 Z" />
          </>
        ) : null}
        {name === 'close' ? <Path {...line} strokeWidth={1.8} d="M6 6 L18 18 M18 6 L6 18" /> : null}
        {name === 'check' ? <Path {...line} strokeWidth={2.2} d="M5 12.5 L10 17.5 L19 7" /> : null}
        {name === 'lock' ? (
          <>
            <Rect {...line} x="5" y="11" width="14" height="9.5" rx="2.5" />
            <Path {...line} d="M8 11 V8 A4 4 0 0 1 16 8 V11" />
          </>
        ) : null}
      </Svg>
    </View>
  );
}
