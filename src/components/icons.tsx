import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from '../lib/theme';

type P = { color?: string; size?: number };
const S = { strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const line = (d: string) =>
  function Icon({ color = C.text, size = 22 }: P) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={d} stroke={color} {...S} />
      </Svg>
    );
  };

export const Close = line('M6 6l12 12M18 6L6 18');
export const Back = line('M15 5l-7 7 7 7');
export const Check = line('M5 12.5l4.5 4.5L19 7.5');
export const Share = line('M12 15V3.5M7.5 7.5L12 3l4.5 4.5M5 12v7a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 19v-7');
export const Trash = line('M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13.5h9l1-13.5');
export const Sliders = line('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5');

export function Camera({ color = C.text, size = 24 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 8h3.5L9 5.5h6L16.5 8H20a1 1 0 011 1v9.5a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" stroke={color} {...S} />
      <Circle cx="12" cy="13.5" r="3.4" stroke={color} {...S} />
    </Svg>
  );
}
export function Photos({ color = C.text, size = 24 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="3.5" y="4.5" width="17" height="15" rx="1.5" stroke={color} {...S} />
      <Path d="M4 16.5l4.5-4.5 4 4 3-3 4.5 4.5" stroke={color} {...S} />
      <Circle cx="15.5" cy="9" r="1.4" fill={color} />
    </Svg>
  );
}

// The mark: a lark coming in through an open doorway.
export function Mark({ size = 32, door = C.pine, bird = C.yellow }: { size?: number; door?: string; bird?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M22 96V44a28 28 0 0156 0v52z" fill={door} />
      <Path d="M30 60c10 1 16-3 20-10 3-7 8-11 14-11 5 0 8 3 9 6l8 3-8 3c0 13-9 22-21 22-10 0-17-5-22-13z" fill={bird} />
      <Path d="M36 40c9 0 16 5 18 13-3 4-8 7-13 7-4-6-6-12-5-20z" fill={bird} />
      <Circle cx="66.5" cy="46" r="1.9" fill={door} />
    </Svg>
  );
}
