import React from 'react';
import Svg, { Circle, Defs, Mask, Path, Rect } from 'react-native-svg';
import { C } from '../lib/theme';

type P = { color?: string; size?: number };

// The Bocado mark: a round plate with a bite taken out of it.
export function Mark({ size = 28, color = C.tomato }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <Mask id="bite">
          <Rect x="0" y="0" width="100" height="100" fill="#fff" />
          <Circle cx="86" cy="22" r="15" fill="#000" />
          <Circle cx="94" cy="44" r="12" fill="#000" />
          <Circle cx="70" cy="8" r="12" fill="#000" />
        </Mask>
      </Defs>
      <Circle cx="50" cy="52" r="44" fill={color} mask="url(#bite)" />
      <Circle cx="50" cy="52" r="26" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={5} mask="url(#bite)" />
    </Svg>
  );
}

export function Plus({ color = C.ink, size = 18 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 4v16M4 12h16" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}
export function Close({ color = C.text, size = 16 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 5l14 14M19 5L5 19" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}
export function Back({ color = C.text, size = 16 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 4l-8 8 8 8" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
export function Gear({ color = C.dim, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth={2} />
      <Path
        d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2L5.5 5.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
export function Camera({ color = C.ink, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.3-2h5l1.3 2h1.7A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx="12" cy="12.5" r="3.4" stroke={color} strokeWidth={2} />
    </Svg>
  );
}
export function Gallery({ color = C.text, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke={color} strokeWidth={2} />
      <Circle cx="9" cy="10" r="1.8" fill={color} />
      <Path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}
export function Pencil({ color = C.text, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}
export function Flame({ color = C.tomato, size = 18 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5c.6 3.2 4.8 5.6 4.8 10.4A4.8 4.8 0 0 1 12 21.5a4.8 4.8 0 0 1-4.8-4.8c0-2.4 1.4-3.8 2.4-4.9.2 1.6.9 2.6 2 3.2C11 11.5 11 6.5 12 2.5z" fill={color} />
    </Svg>
  );
}
export function Chart({ color = C.text, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 20V10M10 20V5M16 20v-7M22 20H2" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}
export function Check({ color = '#FFFFFF', size = 12 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4.5 12.5l5 5L19.5 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
export function Sparkle({ color = '#FFFFFF', size = 16 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill={color} />
    </Svg>
  );
}
