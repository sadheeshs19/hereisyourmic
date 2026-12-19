import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size?: number; color: string; fill?: boolean };
const S = (size: number, children: React.ReactNode) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {children}
  </Svg>
);
const st = (c: string, w = 1.9) => ({ stroke: c, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const Icon = {
  today: ({ size = 24, color }: P) => S(size, <><Circle cx={12} cy={12} r={4} {...st(color)} /><Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...st(color)} /></>),
  plan: ({ size = 24, color }: P) => S(size, <><Rect x={3.5} y={5} width={17} height={15} rx={3} {...st(color)} /><Path d="M3.5 10h17M8 3v4M16 3v4" {...st(color)} /></>),
  moves: ({ size = 24, color }: P) => S(size, <><Circle cx={12} cy={5} r={2} {...st(color)} /><Path d="M12 7.5v6M12 13.5l-4 6M12 13.5l4 6M6 10.5l6-1.5 6 1.5" {...st(color)} /></>),
  me: ({ size = 24, color }: P) => S(size, <><Circle cx={12} cy={8} r={3.6} {...st(color)} /><Path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4" {...st(color)} /></>),
  play: ({ size = 24, color }: P) => S(size, <Path d="M8 5.5v13l10-6.5-10-6.5z" fill={color} {...st(color, 1.5)} />),
  pause: ({ size = 24, color }: P) => S(size, <><Rect x={6.5} y={5} width={3.6} height={14} rx={1.2} fill={color} /><Rect x={13.9} y={5} width={3.6} height={14} rx={1.2} fill={color} /></>),
  next: ({ size = 24, color }: P) => S(size, <><Path d="M6 6l8 6-8 6V6z" fill={color} /><Rect x={16} y={6} width={2.5} height={12} rx={1} fill={color} /></>),
  prev: ({ size = 24, color }: P) => S(size, <><Path d="M18 6l-8 6 8 6V6z" fill={color} /><Rect x={5.5} y={6} width={2.5} height={12} rx={1} fill={color} /></>),
  close: ({ size = 24, color }: P) => S(size, <Path d="M6 6l12 12M18 6L6 18" {...st(color, 2)} />),
  back: ({ size = 24, color }: P) => S(size, <Path d="M15 5l-7 7 7 7" {...st(color, 2)} />),
  lock: ({ size = 24, color }: P) => S(size, <><Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...st(color)} /><Path d="M8 10.5V8a4 4 0 018 0v2.5" {...st(color)} /></>),
  check: ({ size = 24, color }: P) => S(size, <Path d="M5 12.5l4.5 4.5L19 7.5" {...st(color, 2.4)} />),
  flame: ({ size = 24, color }: P) => S(size, <Path d="M12 21c3.9 0 6.5-2.7 6.5-6.3 0-3.8-3-6.1-4.6-9.7-.4 2.6-1.8 4-3.3 4.9.2-1.5-.2-3-1.2-4.4C8.4 8.6 5.5 10.9 5.5 14.7 5.5 18.3 8.1 21 12 21z" fill={color} />),
  sound: ({ size = 24, color }: P) => S(size, <><Path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5z" {...st(color)} /><Path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" {...st(color)} /></>),
  mute: ({ size = 24, color }: P) => S(size, <><Path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5z" {...st(color)} /><Path d="M16 9.5l5 5M21 9.5l-5 5" {...st(color)} /></>),
  gear: ({ size = 24, color }: P) => S(size, <><Circle cx={12} cy={12} r={3} {...st(color)} /><Path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" {...st(color)} /></>),
  clock: ({ size = 24, color }: P) => S(size, <><Circle cx={12} cy={12} r={8.5} {...st(color)} /><Path d="M12 7.5V12l3 2" {...st(color)} /></>),
  sparkle: ({ size = 24, color }: P) => S(size, <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill={color} />),
};
