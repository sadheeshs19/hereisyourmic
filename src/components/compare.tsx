import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import { styleOf } from '../lib/catalog';
import { fileUri } from '../lib/files';
import type { Design } from '../lib/store';
import { C, F } from '../lib/theme';

// Drag to compare. `before` is clipped from the left over a full-size `after`.
export function Compare({ before, after, afterLabel = 'After', intro = false, radius = 12 }: { before: React.ReactNode; after: React.ReactNode; afterLabel?: string; intro?: boolean; radius?: number }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const x = useRef(new Animated.Value(0)).current;
  const at = useRef(0);
  const w = useRef(0);
  const [pct, setPct] = useState(50);

  const go = (v: number) => {
    at.current = Math.max(0, Math.min(w.current, v));
    x.setValue(at.current);
  };
  const settle = () => w.current && setPct(Math.round((at.current / w.current) * 100));

  const pan = useRef(
    PanResponder.create({
      // Sideways drags move the slider; up and down still scrolls the page.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        x.stopAnimation();
        start.current = at.current;
      },
      onPanResponderMove: (_, g) => go(start.current + g.dx),
      onPanResponderRelease: settle,
      onPanResponderTerminate: settle,
    }),
  ).current;
  const start = useRef(0);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const share = w.current ? at.current / w.current : 0.5;
    w.current = width;
    setBox({ w: width, h: height });
    go(width * share);
  };

  // One slow sweep on the welcome screen shows what the handle does.
  useEffect(() => {
    if (!intro || !box.w) return;
    let live = true;
    let anim: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (!live || reduce) return;
      const to = (v: number, duration: number) => Animated.timing(x, { toValue: v, duration, useNativeDriver: false });
      anim = Animated.sequence([Animated.delay(500), to(box.w * 0.82, 900), to(box.w * 0.18, 1400), to(box.w * 0.42, 800)]);
      anim.start(({ finished }) => finished && ((at.current = box.w * 0.42), settle()));
    });
    return () => {
      live = false;
      anim?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro, box.w]);

  const step = (d: number) => {
    go(at.current + (w.current * d) / 100);
    settle();
  };

  return (
    <View
      {...pan.panHandlers}
      onLayout={onLayout}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Before and after slider"
      accessibilityValue={{ min: 0, max: 100, now: pct, text: `${pct}% before, ${100 - pct}% after` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => step(e.nativeEvent.actionName === 'increment' ? 10 : -10)}
      style={{ flex: 1, borderRadius: radius, overflow: 'hidden', backgroundColor: C.sunk }}
    >
      <View style={StyleSheet.absoluteFill}>{after}</View>
      <Tag text={afterLabel} side="right" />
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: x, overflow: 'hidden' }}>
        <View style={{ width: box.w, height: box.h }}>
          {before}
          <Tag text="Before" side="left" />
        </View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[s.line, { transform: [{ translateX: x }] }]}>
        <View style={s.knob}>
          <View style={[s.arrow, { transform: [{ rotate: '45deg' }], marginRight: 3 }]} />
          <View style={[s.arrow, { transform: [{ rotate: '225deg' }], marginLeft: 3 }]} />
        </View>
      </Animated.View>
    </View>
  );
}

function Tag({ text, side }: { text: string; side: 'left' | 'right' }) {
  return (
    <View pointerEvents="none" style={[s.tag, side === 'left' ? { left: 10 } : { right: 10 }]}>
      <Text style={s.tagText}>{text}</Text>
    </View>
  );
}

// The colour preview: the user's own photo under two layers of the style's colours.
export function MoodPhoto({ uri, style }: { uri: string; style: Design['style'] }) {
  const m = styleOf(style).mood;
  return (
    <View style={[StyleSheet.absoluteFill, { isolation: 'isolate' }]}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: m.tint, opacity: m.tintOpacity, mixBlendMode: 'color' }]} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: m.light, opacity: m.lightOpacity, mixBlendMode: 'soft-light' }]} />
    </View>
  );
}

export function DesignImage({ d, side }: { d: Design; side: 'before' | 'after' }) {
  if (side === 'after' && !d.after) return <MoodPhoto uri={fileUri(d.before)} style={d.style} />;
  return <Image source={{ uri: fileUri(side === 'after' ? d.after! : d.before) }} style={StyleSheet.absoluteFill} contentFit="cover" />;
}

const s = StyleSheet.create({
  line: { position: 'absolute', left: -1.5, top: 0, bottom: 0, width: 3, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  knob: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.yellow, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  arrow: { width: 8, height: 8, borderLeftWidth: 2.4, borderBottomWidth: 2.4, borderColor: C.text },
  tag: { position: 'absolute', bottom: 10, backgroundColor: 'rgba(21,48,42,0.82)', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 4 },
  tagText: { color: '#FFFFFF', fontFamily: F.semi, fontSize: 12 },
});
