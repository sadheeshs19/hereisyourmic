import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useStore } from '../lib/store';
import { distanceKm, KAABA, qiblaBearing } from '../lib/times';
import type { Open } from '../nav';
import { FONT } from '../theme';
import { Button, success, T, useTheme } from '../ui';

type Heading = { deg: number; isTrue: boolean; accuracy: number };
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function QiblaScreen({ open }: { open: Open }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { s } = useStore();
  const place = s.place!;
  const bearing = qiblaBearing(place.lat, place.lng);
  const km = distanceKm(place.lat, place.lng, KAABA.lat, KAABA.lng);
  const [h, setH] = useState<Heading | null>(null);
  const [state, setState] = useState<'starting' | 'on' | 'denied' | 'none'>('starting');
  const [tries, setTries] = useState(0);
  const smooth = useRef<number | null>(null);
  const wasFacing = useRef(false);

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    let gone = false;
    const timer = setTimeout(() => !gone && setState((x) => (x === 'starting' ? 'none' : x)), 5000);
    (async () => {
      if (Platform.OS === 'web') return setState('none');
      try {
        let p = await Location.getForegroundPermissionsAsync();
        if (!p.granted && p.canAskAgain) p = await Location.requestForegroundPermissionsAsync();
        if (gone) return;
        if (!p.granted) return setState('denied');
        const got = await Location.watchHeadingAsync((x) => {
          if (gone) return;
          const isTrue = x.trueHeading >= 0;
          const raw = isTrue ? x.trueHeading : x.magHeading;
          if (raw < 0) return;
          const from = smooth.current ?? raw;
          const step = ((raw - from + 540) % 360) - 180;
          smooth.current = (from + step * 0.35 + 360) % 360;
          setH({ deg: smooth.current, isTrue, accuracy: x.accuracy });
          setState('on');
        });
        if (gone) got.remove();
        else sub = got;
      } catch {
        if (!gone) setState('none');
      }
    })();
    return () => {
      gone = true;
      clearTimeout(timer);
      sub?.remove();
    };
  }, [tries]);

  const live = state === 'on' && h !== null;
  const turn = live ? ((bearing - h.deg + 540) % 360) - 180 : 0;
  const near = km < 1;
  const facing = live && !near && Math.abs(turn) <= 4;
  useEffect(() => {
    if (facing && !wasFacing.current) success();
    wasFacing.current = facing;
  }, [facing]);

  const size = Math.min(width - 44, 340);
  const c = size / 2;
  const R = c - 6;
  const rot = live ? -h.deg : 0;
  const compass = POINTS[Math.round(bearing / 45) % 8];
  const msg = near
    ? 'You are beside the Kaaba. Follow the signs around you.'
    : !live
      ? `Face ${Math.round(bearing)}° ${compass}`
      : facing
        ? 'You are facing the qibla'
        : `Turn ${turn > 0 ? 'right' : 'left'} ${Math.round(Math.abs(turn))}°`;

  return (
    <View style={{ flex: 1, backgroundColor: t.page, paddingTop: inset.top + 18, paddingHorizontal: 22 }}>
      <T k="title">Qibla</T>
      <T>{`${place.name}: ${Math.round(bearing)}° from true north (${compass}), ${Math.round(km).toLocaleString('en-US')} km to Makkah.`}</T>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size + 18} viewBox={`0 -18 ${size} ${size + 18}`} accessibilityLabel={msg}>
          <Path d={`M${c - 10} -17h20l-10 14z`} fill={facing ? t.accent : t.ink} />
          <Circle cx={c} cy={c} r={R} fill={facing ? t.accent : t.panel} stroke={facing ? t.accent : t.line} strokeWidth={1.5} />
          <G rotation={rot} origin={`${c}, ${c}`}>
            {[...Array(72)].map((_, i) => {
              const big = i % 18 === 0;
              const a = (i * 5 * Math.PI) / 180;
              const r1 = R - 8;
              const r2 = r1 - (big ? 14 : i % 6 === 0 ? 10 : 5);
              return <Line key={i} x1={c + r1 * Math.sin(a)} y1={c - r1 * Math.cos(a)} x2={c + r2 * Math.sin(a)} y2={c - r2 * Math.cos(a)} stroke={facing ? t.onAccent : t.soft} strokeOpacity={big ? 1 : 0.5} strokeWidth={big ? 2.5 : 1.3} />;
            })}
            {['N', 'E', 'S', 'W'].map((l, i) => {
              const a = (i * Math.PI) / 2;
              const x = c + (R - 38) * Math.sin(a);
              const y = c - (R - 38) * Math.cos(a);
              return <SvgText key={l} x={x} y={y + 6} textAnchor="middle" fontSize={17} fontFamily={FONT.bold} fill={facing ? t.onAccent : l === 'N' ? t.ink : t.soft} transform={`rotate(${-rot}, ${x}, ${y})`}>{l}</SvgText>;
            })}
            <G rotation={bearing} origin={`${c}, ${c}`}>
              <Line x1={c} x2={c} y1={c - 14} y2={c - R + 92} stroke={facing ? t.onAccent : t.accent} strokeWidth={4} strokeLinecap="round" />
              <Rect x={c - 17} y={c - R + 54} width={34} height={34} rx={3} fill={facing ? t.onAccent : t.accent} />
              <Rect x={c - 17} y={c - R + 62} width={34} height={5} fill={t.sun} />
            </G>
          </G>
          <Circle cx={c} cy={c} r={6} fill={facing ? t.onAccent : t.accent} />
        </Svg>
        <T k="head" center style={{ marginTop: 22, fontSize: 26, lineHeight: 34 }}>{msg}</T>
        <View style={{ minHeight: 74, alignItems: 'center', marginTop: 6, maxWidth: 330 }}>
          {live && h.accuracy < 2 ? <T center>The compass needs calibrating. Move the phone in a figure of eight, away from metal and magnets.</T> : null}
          {live && h.accuracy >= 2 ? <T center k="small">{h.isTrue ? 'Hold the phone flat. A phone compass can be several degrees off, so check with a landmark or your mosque.' : 'Using magnetic north, which can be several degrees off here.'}</T> : null}
          {state === 'denied' ? (
            <>
              <T center>The live compass needs location access. You can still use the bearing above with any compass.</T>
              <Button quiet title="Open Settings" onPress={() => void Linking.openSettings()} />
            </>
          ) : null}
          {state === 'none' ? (
            <>
              <T center>No compass reading from this device. Use the bearing above with any compass.</T>
              <Button quiet title="Try again" onPress={() => (setState('starting'), setTries(tries + 1))} />
            </>
          ) : null}
        </View>
        {place.source === 'city' ? <Button quiet title={`Not in ${place.name}? Change place`} onPress={() => open({ name: 'place' })} /> : null}
      </View>
    </View>
  );
}
