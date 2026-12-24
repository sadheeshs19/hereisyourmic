import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { C, SkyTheme } from '../lib/theme';

// The dawn scene: a graded sky, a low sun and two soft hills that melt into the page.
export function Sky({ sky, height, hills = true }: { sky: SkyTheme; height: number; hills?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height, overflow: 'hidden' }]}>
      <LinearGradient colors={hills ? sky.sky : [sky.sky[0], sky.sky[1], sky.sky[3], C.bg]} style={StyleSheet.absoluteFill} />
      {hills ? (
        <Svg width="100%" height={height} viewBox={`0 0 400 ${height}`} preserveAspectRatio="xMidYMax slice" style={StyleSheet.absoluteFill}>
          <Circle cx="200" cy={height - 108} r="128" fill={sky.sun} opacity={0.22} />
          <Circle cx="200" cy={height - 108} r="92" fill={sky.sun} opacity={0.45} />
          <Path d={`M-20 ${height - 74} C70 ${height - 122} 150 ${height - 96} 230 ${height - 78} S380 ${height - 112} 420 ${height - 92} V${height} H-20Z`} fill={sky.hills[1]} />
          <Path d={`M-20 ${height - 44} C60 ${height - 62} 130 ${height - 74} 210 ${height - 60} S350 ${height - 38} 420 ${height - 60} V${height} H-20Z`} fill={sky.hills[0]} opacity={0.75} />
          <Path d={`M-20 ${height - 10} C70 ${height - 30} 170 ${height - 24} 250 ${height - 14} S370 ${height - 16} 420 ${height - 26} V${height + 2} H-20Z`} fill={C.bg} />
        </Svg>
      ) : null}
    </View>
  );
}
