import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

type P = { size?: number; color?: string; fill?: string };

export function Paw({ size = 24, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Ellipse cx="6" cy="10" rx="2.1" ry="2.7" fill={color} />
      <Ellipse cx="18" cy="10" rx="2.1" ry="2.7" fill={color} />
      <Ellipse cx="9.4" cy="5.6" rx="2.1" ry="2.8" fill={color} />
      <Ellipse cx="14.6" cy="5.6" rx="2.1" ry="2.8" fill={color} />
      <Path d="M12 11.2c-3.1 0-6 3.6-6 6.2 0 2 1.6 2.9 3.2 2.6 1.1-.2 1.9-.7 2.8-.7s1.7.5 2.8.7c1.6.3 3.2-.6 3.2-2.6 0-2.6-2.9-6.2-6-6.2z" fill={color} />
    </Svg>
  );
}

export function Sun({ size = 24, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Svg>
  );
}

export function Map({ size = 24, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
      <Path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
      <Path d="M9 4v14M15 6v14" />
    </Svg>
  );
}

export function Shield({ size = 24, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <Path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3z" />
      <Path d="M12 9v6M9 12h6" />
    </Svg>
  );
}

export function People({ size = 24, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Circle cx="9" cy="8" r="3.2" />
      <Path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" />
      <Circle cx="17" cy="9" r="2.4" />
      <Path d="M17.5 14.2c2 .4 3.2 2 3.5 4.3" />
    </Svg>
  );
}

export function Check({ size = 18, color = '#fff' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function Lock({ size = 18, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <Path d="M8 10.5V7.8a4 4 0 018 0v2.7" />
    </Svg>
  );
}

export function Chevron({ size = 18, color = '#000', dir = 'right' }: P & { dir?: 'right' | 'down' | 'left' }) {
  const d = dir === 'down' ? 'M6 9l6 6 6-6' : dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={d} />
    </Svg>
  );
}

export function Gear({ size = 22, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="3" />
      <Path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
    </Svg>
  );
}

export function Close({ size = 22, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <Path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

export function Bell({ size = 20, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15L6 16z" />
      <Path d="M10 20.5a2.2 2.2 0 004 0" />
    </Svg>
  );
}

export function Drop({ size = 20, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3c3 4 6 7.2 6 10.6A6 6 0 016 13.6C6 10.2 9 7 12 3z" fill={color} />
    </Svg>
  );
}

export function Bowl({ size = 20, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Path d="M3 12h18c0 4-3.4 7-9 7s-9-3-9-7z" fill={color} />
      <Path d="M8 9c1.5-1 2.5-1 4 0s2.5 1 4 0" />
    </Svg>
  );
}

export function Moon({ size = 20, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" fill={color} />
    </Svg>
  );
}

export function Plus({ size = 18, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <Path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function Minus({ size = 18, color = '#000' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <Path d="M5 12h14" />
    </Svg>
  );
}
