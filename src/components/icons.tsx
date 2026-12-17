import React from 'react';
import { View } from 'react-native';
import { C } from '../lib/theme';

// Small drawn icons so the app needs no icon font.
export function Plus({ color = C.ink, size = 18 }: { color?: string; size?: number }) {
  const t = Math.max(2, size / 8);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size, height: t, borderRadius: t, backgroundColor: color }} />
      <View style={{ position: 'absolute', width: t, height: size, borderRadius: t, backgroundColor: color }} />
    </View>
  );
}

export function Close({ color = C.text, size = 16 }: { color?: string; size?: number }) {
  const t = 2;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size * 1.2, height: t, borderRadius: t, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      <View style={{ position: 'absolute', width: size * 1.2, height: t, borderRadius: t, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
    </View>
  );
}

export function Back({ color = C.text, size = 14 }: { color?: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderLeftWidth: 2.2,
        borderBottomWidth: 2.2,
        borderColor: color,
        transform: [{ rotate: '45deg' }, { translateX: 2 }, { translateY: -2 }],
      }}
    />
  );
}

export function Play({ color = C.text, size = 16 }: { color?: string; size?: number }) {
  return (
    <View
      style={{
        width: 0,
        height: 0,
        marginLeft: size / 5,
        borderTopWidth: size / 1.6,
        borderBottomWidth: size / 1.6,
        borderLeftWidth: size,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: color,
      }}
    />
  );
}

export function Pause({ color = C.text, size = 16 }: { color?: string; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: size / 4 }}>
      <View style={{ width: size / 3, height: size, borderRadius: 2, backgroundColor: color }} />
      <View style={{ width: size / 3, height: size, borderRadius: 2, backgroundColor: color }} />
    </View>
  );
}

export function Gear({ color = C.dim, size = 18 }: { color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 45, 90, 135].map(r => (
        <View key={r} style={{ position: 'absolute', width: size, height: size / 4.5, borderRadius: 2, backgroundColor: color, transform: [{ rotate: `${r}deg` }] }} />
      ))}
      <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: color }} />
      <View style={{ position: 'absolute', width: size * 0.28, height: size * 0.28, borderRadius: size, backgroundColor: C.bg }} />
    </View>
  );
}

// The Glint mark: a lens ring with a small spark at its edge.
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, borderRadius: size, borderWidth: size * 0.14, borderColor: C.glint }} />
      <View
        style={{
          position: 'absolute',
          right: -size * 0.05,
          top: -size * 0.05,
          width: size * 0.34,
          height: size * 0.34,
          borderRadius: size,
          backgroundColor: C.text,
          borderWidth: size * 0.06,
          borderColor: C.bg,
        }}
      />
    </View>
  );
}
