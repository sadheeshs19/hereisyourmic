import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, FlatList, Linking, PanResponder, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PoseArt, PoseOverlay } from '../components/PoseArt';
import { Button, IconButton, Row, T, tap } from '../components/ui';
import { forYou, getPose, outlineOf } from '../data/poses';
import { usePro } from '../lib/pro';
import { Timer, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const TIMERS: Timer[] = [0, 3, 5, 10];
const START = { x: 0, y: 0, s: 1 };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function CameraScreen() {
  useKeepAwake();
  const params = useLocalSearchParams<{ pose?: string }>();
  const { data, update } = useStore();
  const { isPro } = usePro();
  const inset = useSafeAreaInsets();
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const [perm, ask, refresh] = useCameraPermissions();
  const cam = useRef<CameraView>(null);

  // Only poses this person can use reach the camera strip.
  const poses = useMemo(() => {
    const all = forYou(data.quiz).filter(p => p.free || isPro);
    const first = getPose(params.pose);
    const saved = all.filter(p => data.saved.includes(p.id));
    return [...new Set([...(first && (first.free || isPro) ? [first] : []), ...saved, ...all])];
    // The strip should not reshuffle while shooting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro, params.pose]);
  const [poseId, setPoseId] = useState<string | null>(poses[0]?.id ?? null);
  const pose = getPose(poseId);

  const [facing, setFacing] = useState<'front' | 'back'>(() => {
    if (pose?.cat === 'mirror' || data.quiz.helper === 'friend') return 'back';
    return 'front';
  });
  const [flash, setFlash] = useState(false);
  const [flip, setFlip] = useState(false);
  const [faint, setFaint] = useState(false);
  const [pos, setPos] = useState(START);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  // Preview is 3:4, the shape of the saved photo, so what lines up here lines up in the picture.
  const top = inset.top + 52;
  const pw = Math.min(width, ((height - top - Math.max(inset.bottom, 12) - 196) * 3) / 4);
  const ph = (pw * 4) / 3;

  const posRef = useRef(pos);
  posRef.current = pos;
  const g = useRef({ x: 0, y: 0, s: 1, d: 0, cx: 0, cy: 0 });
  const pan = useMemo(() => {
    const begin = (ts: { pageX: number; pageY: number }[]) => {
      const two = ts.length > 1;
      g.current = {
        ...posRef.current,
        d: two ? Math.hypot(ts[0].pageX - ts[1].pageX, ts[0].pageY - ts[1].pageY) : 0,
        cx: two ? (ts[0].pageX + ts[1].pageX) / 2 : ts[0].pageX,
        cy: two ? (ts[0].pageY + ts[1].pageY) / 2 : ts[0].pageY,
      };
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: e => begin(e.nativeEvent.touches.length ? [...e.nativeEvent.touches] : [e.nativeEvent]),
      onPanResponderMove: e => {
        const ts = e.nativeEvent.touches.length ? [...e.nativeEvent.touches] : [e.nativeEvent];
        const two = ts.length > 1;
        if (two !== g.current.d > 0) return begin(ts); // a finger was added or lifted
        const cx = two ? (ts[0].pageX + ts[1].pageX) / 2 : ts[0].pageX;
        const cy = two ? (ts[0].pageY + ts[1].pageY) / 2 : ts[0].pageY;
        const s = two ? clamp((g.current.s * Math.hypot(ts[0].pageX - ts[1].pageX, ts[0].pageY - ts[1].pageY)) / g.current.d, 0.4, 2.2) : g.current.s;
        setPos({ s, x: clamp(g.current.x + cx - g.current.cx, -pw * 0.6, pw * 0.6), y: clamp(g.current.y + cy - g.current.cy, -ph * 0.6, ph * 0.6) });
      },
    });
  }, [pw, ph]);

  const stop = useCallback(() => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    setCount(null);
  }, []);
  useEffect(() => {
    if (!focused) stop();
    return stop;
  }, [focused, stop]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => (s === 'active' ? refresh() : stop()));
    return () => sub.remove();
  }, [refresh, stop]);

  const shoot = useCallback(async () => {
    if (!cam.current) return;
    setBusy(true);
    try {
      const pic = await cam.current.takePictureAsync({ quality: 0.92 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.push({ pathname: '/review', params: { uri: pic.uri, pose: poseId ?? '' } });
    } catch {
      Alert.alert('The photo was not taken', 'Close other apps that use the camera and try again.');
    } finally {
      setBusy(false);
    }
  }, [poseId]);

  const press = () => {
    if (count !== null) return stop();
    if (!data.timer) return void shoot();
    let left: number = data.timer;
    setCount(left);
    tap();
    tick.current = setInterval(() => {
      left -= 1;
      if (left > 0) {
        setCount(left);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      } else {
        stop();
        shoot();
      }
    }, 1000);
  };

  const pick = (id: string | null) => {
    tap();
    setPoseId(id);
    setPos(START);
  };

  if (!perm) return <View style={{ flex: 1, backgroundColor: C.ink }} />;
  if (!perm.granted)
    return (
      <View style={{ flex: 1, backgroundColor: C.ink, paddingTop: inset.top, paddingBottom: Math.max(inset.bottom, 16) }}>
        <StatusBar style="light" />
        <IconButton name="close" label="Close camera" color="#fff" onPress={() => router.back()} style={{ alignSelf: 'flex-start', marginLeft: 8 }} />
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
          <T k="title" color="#fff">Poselle draws the pose over your camera</T>
          <T color={C.onFilm}>Photos stay on your phone. Poselle never uploads them.</T>
        </View>
        <View style={{ paddingHorizontal: 24 }}>
          <Button tone="wax" label={perm.canAskAgain ? 'Continue' : 'Open iPhone Settings'} onPress={() => (perm.canAskAgain ? ask() : Linking.openSettings())} />
          {!perm.canAskAgain && <T k="small" color={C.onFilm} style={{ textAlign: 'center', marginTop: 10 }}>Turn on Camera for Poselle, then come back.</T>}
        </View>
      </View>
    );

  const counting = count !== null;
  const box = pose ? outlineOf(pose.id).box : null;
  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <StatusBar style="light" />
      <Row style={{ height: 52, marginTop: inset.top, paddingHorizontal: 8, justifyContent: 'space-between', opacity: counting ? 0 : 1 }}>
        <IconButton name="close" label="Close camera" color="#fff" onPress={() => router.back()} />
        <Row style={{ gap: 6 }}>
          {facing === 'back' && <IconButton name="bolt" label={flash ? 'Flash on' : 'Flash off'} active={flash} color="#fff" fill={flash ? '#fff' : undefined} onPress={() => setFlash(!flash)} />}
          <Pressable accessibilityRole="button" accessibilityLabel={data.timer ? `Timer ${data.timer} seconds` : 'Timer off'} hitSlop={4}
            onPress={() => { tap(); update({ timer: TIMERS[(TIMERS.indexOf(data.timer) + 1) % TIMERS.length] }); }} style={S.pill}>
            <T k="strong" color="#fff" maxFontSizeMultiplier={1.1}>{data.timer ? `Timer ${data.timer}s` : 'Timer off'}</T>
          </Pressable>
          <IconButton name={data.grid ? 'grid' : 'gridOff'} label={data.grid ? 'Grid on' : 'Grid off'} active={data.grid} color="#fff" onPress={() => update({ grid: !data.grid })} />
        </Row>
      </Row>

      <View style={{ width: pw, height: ph, alignSelf: 'center', overflow: 'hidden', backgroundColor: '#000' }}>
        {focused && (
          <CameraView ref={cam} style={StyleSheet.absoluteFill} facing={facing} mode="picture" flash={flash && facing === 'back' ? 'on' : 'off'}
            mirror={facing === 'front' && data.mirror} onCameraReady={() => setReady(true)}
            onMountError={() => Alert.alert('The camera did not start', 'Close other apps that use the camera, then open Poselle again.')} />
        )}
        {data.grid && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[1, 2].map(i => <View key={`v${i}`} style={[S.rule, { left: (pw * i) / 3, top: 0, bottom: 0, width: StyleSheet.hairlineWidth * 2 }]} />)}
            {[1, 2].map(i => <View key={`h${i}`} style={[S.rule, { top: (ph * i) / 3, left: 0, right: 0, height: StyleSheet.hairlineWidth * 2 }]} />)}
          </View>
        )}
        {pose && (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: faint ? 0.35 : 1, transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: pos.s }] }]}>
            <PoseOverlay id={pose.id} width={pw} flip={flip} />
          </View>
        )}
        <View style={StyleSheet.absoluteFill} {...pan.panHandlers}
          accessible accessibilityLabel={pose ? `${pose.name} outline. ${pose.steps.join(' ')}` : 'Camera preview'} />
        {pose && !counting && (
          <View style={S.side}>
            <IconButton name="flip" label="Flip the outline" color="#fff" onPress={() => setFlip(!flip)} />
            <IconButton name="eye" label={faint ? 'Show a strong outline' : 'Show a faint outline'} active={faint} color={faint ? C.onFilm : '#fff'} onPress={() => setFaint(!faint)} />
            {(pos !== START && (pos.x || pos.y || pos.s !== 1)) ? <IconButton name="reset" label="Reset outline position" color="#fff" onPress={() => setPos(START)} /> : null}
          </View>
        )}
        {counting && (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: box && box[1] > 90 ? 'flex-start' : 'flex-end', padding: 12 }]}>
            <T accessibilityLiveRegion="assertive" maxFontSizeMultiplier={1} color="#fff" style={S.count}>{count}</T>
          </View>
        )}
      </View>

      <View style={{ flex: 1, justifyContent: 'space-evenly', paddingBottom: Math.max(inset.bottom, 12), opacity: 1 }}>
        <View style={{ height: 84, opacity: counting ? 0.25 : 1 }} pointerEvents={counting ? 'none' : 'auto'}>
          <FlatList horizontal showsHorizontalScrollIndicator={false} data={[null, ...poses]} keyExtractor={p => p?.id ?? 'none'} initialNumToRender={8}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 8, alignItems: 'center' }}
            renderItem={({ item }) => {
              const on = (item?.id ?? null) === poseId;
              return (
                <Pressable accessibilityRole="button" accessibilityLabel={item?.name ?? 'No outline'} accessibilityState={{ selected: on }}
                  onPress={() => pick(item?.id ?? null)} style={[S.thumb, on && { borderColor: C.wax }]}>
                  {item ? <PoseArt id={item.id} width={54} stroke={5} /> : <T k="small" maxFontSizeMultiplier={1} style={{ textAlign: 'center' }}>No{'\n'}outline</T>}
                </Pressable>
              );
            }} />
        </View>
        <Row style={{ paddingHorizontal: 28, justifyContent: 'space-between' }}>
          <IconButton name="swap" label="Switch camera" color="#fff" onPress={() => { setReady(false); setFacing(facing === 'front' ? 'back' : 'front'); }} style={{ width: 64, opacity: counting ? 0 : 1 }} />
          <Pressable accessibilityRole="button" accessibilityLabel={counting ? 'Cancel timer' : 'Take photo'} disabled={busy || !ready} onPress={press}
            style={({ pressed }) => [S.shutter, { opacity: busy || !ready ? 0.45 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
            <View style={counting ? S.stop : S.dot} />
          </Pressable>
          <View style={{ width: 64 }}>
            {isPro ? null : (
              <Pressable accessibilityRole="button" accessibilityLabel="See all poses with Pro" onPress={() => { tap(); router.push('/paywall'); }} style={{ minHeight: 44, justifyContent: 'center', opacity: counting ? 0 : 1 }}>
                <T k="small" color={C.onFilm} maxFontSizeMultiplier={1} style={{ textAlign: 'center' }}>More poses</T>
              </Pressable>
            )}
          </View>
        </Row>
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  pill: { minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' },
  rule: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.45)' },
  side: { position: 'absolute', right: 8, top: 8, backgroundColor: 'rgba(42,20,51,0.55)', borderRadius: 6 },
  count: { fontFamily: F.black, fontSize: 112, lineHeight: 120, textShadowColor: 'rgba(42,20,51,0.7)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } },
  thumb: { width: 60, height: 78, borderRadius: 3, borderWidth: 3, borderColor: 'transparent', backgroundColor: C.sheet, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shutter: { width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dot: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
  stop: { width: 28, height: 28, borderRadius: 4, backgroundColor: C.wax },
});
