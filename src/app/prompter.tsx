import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close, Pause, Play } from '../components/icons';
import { IconButton, tap } from '../components/ui';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { clock, wordCount } from '../lib/text';
import { C, F } from '../lib/theme';

const MIN_WPM = 60;
const MAX_WPM = 240;

export default function Prompter() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getScript, settings, updateSettings } = useStore();
  const { isPro } = usePro();
  const script = getScript(id);
  const body = script?.body ?? '';
  const words = useMemo(() => wordCount(body), [body]);

  const [camPerm, reqCam] = useCameraPermissions();
  const [micPerm, reqMic] = useMicrophonePermissions();
  const camOn = !!camPerm?.granted;
  const camRef = useRef<CameraView>(null);
  const [camReady, setCamReady] = useState(false);

  const [wpm, setWpm] = useState(settings.wpm);
  const [fontSize, setFontSize] = useState(settings.fontSize);
  const [mirror, setMirror] = useState(settings.mirror);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const panelH = Math.round(winH * 0.46);
  const padTop = Math.round(panelH * 0.22);
  const padBottom = panelH;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const y = useRef(0);
  const contentH = useRef(0);
  const recordingRef = useRef(false);
  const pps = useRef(30);

  // Pixels per second so that the text moves at the chosen words per minute.
  const recompute = useCallback(() => {
    const textH = Math.max(1, contentH.current - padTop - padBottom);
    const secs = Math.max(1, (Math.max(words, 1) / wpm) * 60);
    pps.current = textH / secs;
  }, [words, wpm, padTop, padBottom]);
  useEffect(recompute, [recompute, fontSize]);

  // Remember the reader's choices for next time.
  useEffect(() => {
    const t = setTimeout(() => updateSettings({ wpm, fontSize, mirror }), 500);
    return () => clearTimeout(t);
  }, [wpm, fontSize, mirror, updateSettings]);

  // Smooth scroll loop.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = Date.now();
    const step = () => {
      const now = Date.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const max = Math.max(0, contentH.current - panelH);
      y.current = Math.min(max, y.current + pps.current * dt);
      scrollRef.current?.scrollTo({ y: y.current, animated: false });
      if (y.current >= max) {
        if (!recordingRef.current) setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, panelH]);

  // Countdown, then go.
  const runCountdown = useCallback(
    (then: () => void) => {
      const n = settings.countdown;
      if (!n) return then();
      setCount(n);
      let left = n;
      const iv = setInterval(() => {
        left -= 1;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        if (left <= 0) {
          clearInterval(iv);
          setCount(0);
          then();
        } else setCount(left);
      }, 1000);
    },
    [settings.countdown],
  );

  const toTop = () => {
    y.current = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const togglePlay = () => {
    if (count) return;
    if (playing) {
      setPlaying(false);
      return;
    }
    const max = Math.max(0, contentH.current - panelH);
    if (y.current >= max - 2) toTop();
    if (y.current < 4) runCountdown(() => setPlaying(true));
    else setPlaying(true);
  };

  const askCamera = async () => {
    const r = await reqCam();
    if (!r.granted && !r.canAskAgain) {
      Alert.alert('Camera is off', 'Allow camera access for Glint in Settings to see yourself while you read.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
    }
    return r.granted;
  };

  const startRecording = async () => {
    if (!isPro) {
      router.push({ pathname: '/paywall', params: { from: 'record' } });
      return;
    }
    const cam = camOn || (await askCamera());
    if (!cam) return;
    const mic = micPerm?.granted || (await reqMic()).granted;
    if (!mic) {
      Alert.alert('Microphone is off', 'Allow microphone access for Glint in Settings so your video has sound.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    if (!camReady) {
      Alert.alert('One moment', 'The camera is still starting. Try again in a second.');
      return;
    }
    setPlaying(false);
    toTop();
    runCountdown(async () => {
      if (!camRef.current) return;
      recordingRef.current = true;
      setRecording(true);
      setElapsed(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const started = Date.now();
      const iv = setInterval(() => setElapsed((Date.now() - started) / 1000), 250);
      setPlaying(true);
      try {
        const res = await camRef.current.recordAsync({ maxDuration: 60 * 30 });
        if (res?.uri) router.push({ pathname: '/review', params: { uri: res.uri, id } });
      } catch (e: any) {
        Alert.alert('Recording stopped', e?.message ?? 'Something went wrong while recording.');
      } finally {
        clearInterval(iv);
        recordingRef.current = false;
        setRecording(false);
        setPlaying(false);
      }
    });
  };

  const stopRecording = () => {
    tap();
    camRef.current?.stopRecording();
  };

  // Stop a recording if the screen goes away.
  useEffect(
    () => () => {
      if (recordingRef.current) {
        try {
          camRef.current?.stopRecording();
        } catch {}
      }
    },
    [],
  );

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!playing) y.current = e.nativeEvent.contentOffset.y;
  };

  const bump = (d: number) => setWpm(w => Math.max(MIN_WPM, Math.min(MAX_WPM, w + d)));
  const font = (d: number) => setFontSize(f => Math.max(22, Math.min(56, f + d)));

  if (!script) {
    return (
      <View style={[st.center, { backgroundColor: C.bg }]}>
        <Text style={st.missing}>This script is gone.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[st.missing, { color: C.glint, marginTop: 12 }]}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {camOn ? (
        <CameraView
          ref={camRef}
          style={StyleSheet.absoluteFill}
          facing="front"
          mode="video"
          videoQuality="1080p"
          onCameraReady={() => setCamReady(true)}
        />
      ) : (
        <LinearGradient colors={['#14110C', '#000']} style={StyleSheet.absoluteFill} />
      )}

      {/* Script panel, right under the lens */}
      <View style={[st.panel, { height: panelH + insets.top, paddingTop: insets.top }]}>
        <View style={{ flex: 1, transform: mirror ? [{ scaleX: -1 }] : undefined }}>
          <ScrollView
            ref={scrollRef}
            scrollEnabled={!playing}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onContentSizeChange={(_, h) => {
              contentH.current = h;
              recompute();
            }}
            contentContainerStyle={{ paddingTop: padTop, paddingBottom: padBottom, paddingHorizontal: 26 }}
          >
            <Pressable onPress={togglePlay}>
              <Text style={[st.script, { fontSize, lineHeight: Math.round(fontSize * 1.32) }]}>{body}</Text>
            </Pressable>
          </ScrollView>
          <LinearGradient pointerEvents="none" colors={['rgba(8,7,5,0.98)', 'rgba(8,7,5,0)']} style={[st.fade, { top: 0, height: padTop * 0.8 }]} />
          <LinearGradient pointerEvents="none" colors={['rgba(8,7,5,0)', 'rgba(8,7,5,0.98)']} style={[st.fade, { bottom: 0, height: panelH * 0.3 }]} />
          <View pointerEvents="none" style={[st.readMark, { top: padTop + fontSize * 0.35 }]} />
        </View>
      </View>

      {recording ? (
        <View style={[st.timer, { top: insets.top + panelH + 12 }]}>
          <View style={st.timerDot} />
          <Text style={st.timerText}>{clock(elapsed)}</Text>
        </View>
      ) : null}

      {count ? (
        <View pointerEvents="none" style={st.countWrap}>
          <Text style={st.count}>{count}</Text>
        </View>
      ) : null}

      {/* Controls */}
      <View style={[st.controls, { paddingBottom: insets.bottom + 18 }]}>
        {!recording ? (
          <View style={st.tuneRow}>
            <View style={st.pill}>
              <Pressable hitSlop={8} onPress={() => (tap(), bump(-10))} style={st.pillBtn}>
                <Text style={st.pillSign}>–</Text>
              </Pressable>
              <View style={{ alignItems: 'center', minWidth: 64 }}>
                <Text style={st.pillValue}>{wpm}</Text>
                <Text style={st.pillUnit}>words/min</Text>
              </View>
              <Pressable hitSlop={8} onPress={() => (tap(), bump(10))} style={st.pillBtn}>
                <Text style={st.pillSign}>+</Text>
              </Pressable>
            </View>
            <View style={st.pill}>
              <Pressable hitSlop={8} onPress={() => (tap(), font(-2))} style={st.pillBtn}>
                <Text style={[st.pillSign, { fontSize: 14 }]}>A</Text>
              </Pressable>
              <Pressable hitSlop={8} onPress={() => (tap(), font(2))} style={st.pillBtn}>
                <Text style={[st.pillSign, { fontSize: 22 }]}>A</Text>
              </Pressable>
            </View>
            <Pressable onPress={() => (tap(), setMirror(m => !m))} style={[st.pill, st.mirror, mirror && st.mirrorOn]}>
              <Text style={[st.mirrorText, mirror && { color: C.ink }]}>Mirror</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={st.mainRow}>
          <IconButton label="Close" onPress={() => (recording ? stopRecording() : router.back())} style={st.side}>
            <Close />
          </IconButton>

          <Pressable
            accessibilityLabel={recording ? 'Stop recording' : 'Record'}
            onPress={recording ? stopRecording : startRecording}
            style={({ pressed }) => [st.recOuter, pressed && { transform: [{ scale: 0.95 }] }]}
          >
            <View style={recording ? st.recStop : st.recInner} />
            {!isPro && !recording ? (
              <View style={st.lock}>
                <Text style={st.lockText}>PRO</Text>
              </View>
            ) : null}
          </Pressable>

          <IconButton label={playing ? 'Pause' : 'Play'} onPress={togglePlay} style={st.side}>
            {playing ? <Pause size={15} /> : <Play size={14} />}
          </IconButton>
        </View>

        {!recording ? (
          <Text style={st.hint}>
            {camOn ? 'Play to practise. Record when you are ready.' : 'Play to practise without recording.'}
          </Text>
        ) : null}
        {!camOn && !recording ? (
          <Pressable onPress={() => (tap(), askCamera())}>
            <Text style={st.camLink}>Turn on the camera to see yourself</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missing: { color: C.text, fontFamily: F.medium, fontSize: 16 },
  panel: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: 'rgba(8,7,5,0.86)', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  script: { color: C.text, fontFamily: F.semi, letterSpacing: -0.2 },
  fade: { position: 'absolute', left: 0, right: 0 },
  readMark: { position: 'absolute', left: 8, width: 0, height: 0, borderTopWidth: 7, borderBottomWidth: 7, borderLeftWidth: 10, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: C.glint },
  timer: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  timerDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.rec },
  timerText: { color: C.text, fontFamily: F.semi, fontSize: 15, fontVariant: ['tabular-nums'] },
  countWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  count: { color: C.glint, fontFamily: F.serif, fontSize: 140, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 20 },
  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 16, paddingHorizontal: 18 },
  tuneRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 18 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,14,12,0.78)', borderRadius: 18, paddingHorizontal: 6, height: 50, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  pillBtn: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  pillSign: { color: C.text, fontFamily: F.semi, fontSize: 20 },
  pillValue: { color: C.text, fontFamily: F.semi, fontSize: 16, fontVariant: ['tabular-nums'] },
  pillUnit: { color: C.dim, fontFamily: F.medium, fontSize: 10 },
  mirror: { paddingHorizontal: 14 },
  mirrorOn: { backgroundColor: C.glint, borderColor: C.glint },
  mirrorText: { color: C.text, fontFamily: F.semi, fontSize: 13 },
  mainRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  side: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(15,14,12,0.78)' },
  recOuter: { width: 84, height: 84, borderRadius: 42, borderWidth: 5, borderColor: C.text, alignItems: 'center', justifyContent: 'center' },
  recInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.rec },
  recStop: { width: 30, height: 30, borderRadius: 7, backgroundColor: C.rec },
  lock: { position: 'absolute', top: -6, right: -10, backgroundColor: C.glint, borderRadius: 7, paddingHorizontal: 6, paddingVertical: 2 },
  lockText: { color: C.ink, fontFamily: F.semi, fontSize: 10, letterSpacing: 1 },
  hint: { color: C.dim, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 14 },
  camLink: { color: C.glint, fontFamily: F.semi, fontSize: 13, textAlign: 'center', marginTop: 8 },
});
