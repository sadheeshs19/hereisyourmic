import React, { useEffect, useId, useRef } from 'react';
import { Animated, Easing, StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { useReduceMotion } from '../lib/motion';
import { SKIES, SkyTheme } from '../lib/theme';

export type DewMood = 'awake' | 'happy' | 'sleepy';

const BODY = 'M100 76 C106 100 158 116 158 168 A58 57 0 0 1 42 168 C42 116 94 100 100 76Z';
const INK = '#3A2742';
const STEM = '#5E9B74';

// Dew, the droplet with a sprout. stage 0..4: one leaf, two leaves, taller, bud, bloom.
export function Dew({
  size = 140,
  stage = 0,
  mood = 'awake',
  sky = SKIES[0],
  float = false,
  shadow = true,
  style,
}: {
  size?: number;
  stage?: number;
  mood?: DewMood;
  sky?: SkyTheme;
  float?: boolean;
  shadow?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduce = useReduceMotion();
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!float || reduce) {
      y.setValue(0);
      return;
    }
    const half = (toValue: number) => Animated.timing(y, { toValue, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => loop.stop();
  }, [float, reduce, y]);

  const lift = stage >= 2 ? -8 : 0;
  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Dew, a dewdrop with a small sprout"
      style={[{ width: size, height: size * 1.2, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.04] }) }] }, style]}
    >
      <Svg width={size} height={size * 1.2} viewBox="0 0 200 240">
        <Defs>
          <LinearGradient id={`b${id}`} x1="0.25" y1="0" x2="0.6" y2="1">
            <Stop offset="0" stopColor={sky.drop[0]} />
            <Stop offset="0.5" stopColor={sky.drop[1]} />
            <Stop offset="1" stopColor={sky.drop[2]} />
          </LinearGradient>
          <RadialGradient id={`g${id}`} cx="0.5" cy="1.04" rx="0.62" ry="0.42" fx="0.5" fy="1.04">
            <Stop offset="0" stopColor={sky.glow} stopOpacity="1" />
            <Stop offset="0.6" stopColor={sky.glow} stopOpacity="0.55" />
            <Stop offset="1" stopColor={sky.glow} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {shadow ? <Ellipse cx="100" cy="229" rx="50" ry="6.5" fill="#6A3A66" opacity={0.14} /> : null}

        {/* Sprout */}
        <Path d={stage >= 2 ? 'M101 86 C97 62 101 40 104 24' : 'M101 86 C98 66 100 54 104 44'} stroke={STEM} strokeWidth={5} strokeLinecap="round" fill="none" />
        {stage >= 1 ? (
          <G y={lift}>
            <Path d="M102 62 C84 64 62 54 58 32 C80 28 99 40 102 62Z" fill="#7DB88B" />
            <Path d="M100 58 C90 50 77 42 65 37" stroke={STEM} strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" />
          </G>
        ) : null}
        <G y={stage >= 2 ? 4 : 0}>
          <Path d="M103 52 C104 30 122 16 146 18 C146 42 126 56 103 52Z" fill="#94CB9A" />
          <Path d="M105 49 C114 39 126 30 139 23" stroke={STEM} strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" />
        </G>
        {stage === 3 ? (
          <G>
            <Path d="M104 30 C92 24 93 9 104 1 C115 9 116 24 104 30Z" fill="#F2A3A6" />
            <Path d="M104 30 C98 22 99 11 104 4" stroke="#DB7F88" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          </G>
        ) : null}
        {stage >= 4 ? (
          <G>
            {[0, 72, 144, 216, 288].map(r => (
              <Ellipse key={r} cx="104" cy="10" rx="7.5" ry="9.5" fill="#F4A9AC" transform={`rotate(${r} 104 20)`} />
            ))}
            <Circle cx="104" cy="20" r="6" fill="#FFD28F" />
          </G>
        ) : null}

        {/* Drop */}
        <Path d={BODY} fill={`url(#b${id})`} />
        <Path d={BODY} fill={`url(#g${id})`} />
        <Path d="M62 146 C66 132 76 124 84 118" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.85} />
        <Circle cx="59" cy="161" r="4" fill="#FFFFFF" opacity={0.85} />

        {/* Face */}
        <Ellipse cx="70" cy="184" rx="9" ry="6" fill="#F08F92" opacity={0.55} />
        <Ellipse cx="130" cy="184" rx="9" ry="6" fill="#F08F92" opacity={0.55} />
        {mood === 'sleepy' ? (
          <Path d="M75 171 q7 6 14 0 M111 171 q7 6 14 0" stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none" />
        ) : mood === 'happy' ? (
          <Path d="M75 173 q7 -8 14 0 M111 173 q7 -8 14 0" stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none" />
        ) : (
          <G>
            <Ellipse cx="82" cy="171" rx="5" ry="6.5" fill={INK} />
            <Ellipse cx="118" cy="171" rx="5" ry="6.5" fill={INK} />
            <Circle cx="84" cy="168.5" r="1.8" fill="#FFFFFF" />
            <Circle cx="120" cy="168.5" r="1.8" fill="#FFFFFF" />
          </G>
        )}
        <Path d="M92 183 q8 8 16 0" stroke={INK} strokeWidth={3.4} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

// One small droplet: used for the days of the week and small marks.
export function Drop({ size = 30, fill, stroke, strokeWidth = 1.6 }: { size?: number; fill?: string; stroke?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size * 1.18} viewBox="0 0 34 40">
      <Path d="M17 2 C19 9 31 15 31 25.5 A14 13 0 0 1 3 25.5 C3 15 15 9 17 2Z" fill={fill ?? 'none'} stroke={stroke ?? 'none'} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </Svg>
  );
}
