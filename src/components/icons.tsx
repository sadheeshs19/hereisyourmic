import React from 'react';
import { View } from 'react-native';
import { C } from '../lib/theme';

// Small drawn icons so the app needs no icon font.
export function Plus({ color = C.white, size = 18 }: { color?: string; size?: number }) {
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

// The Sundew mark: a rising sun with a dew drop beneath it.
export function Mark({ size = 28 }: { size?: number }) {
  const sun = size * 0.62;
  const drop = size * 0.34;
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ width: sun, height: sun / 2, overflow: 'hidden', marginTop: size * 0.12 }}>
        <View style={{ width: sun, height: sun, borderRadius: sun, backgroundColor: C.sun }} />
      </View>
      <View style={{ width: size * 0.86, height: Math.max(2, size * 0.06), borderRadius: 2, backgroundColor: C.plum, marginTop: size * 0.03 }} />
      <View
        style={{
          width: drop,
          height: drop,
          marginTop: size * 0.08,
          backgroundColor: C.dew,
          borderTopRightRadius: drop,
          borderBottomLeftRadius: drop,
          borderBottomRightRadius: drop,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  );
}

export function Check({ color = C.white, size = 14 }: { color?: string; size?: number }) {
  return (
    <View
      style={{
        width: size * 0.9,
        height: size * 0.5,
        borderLeftWidth: 2.4,
        borderBottomWidth: 2.4,
        borderColor: color,
        transform: [{ rotate: '-45deg' }, { translateY: -size * 0.1 }],
      }}
    />
  );
}

export function Lock({ color = C.dim, size = 14 }: { color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ position: 'absolute', top: 0, width: size * 0.62, height: size * 0.62, borderRadius: size, borderWidth: 2, borderColor: color }} />
      <View style={{ width: size, height: size * 0.6, borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

export function Chevron({ color = C.faint, size = 10 }: { color?: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRightWidth: 2,
        borderTopWidth: 2,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      }}
    />
  );
}
