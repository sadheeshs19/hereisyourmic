import React, { useEffect, useRef, useState } from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import POSES from '../data/poses.json';
import { C } from '../lib/theme';

type Pose = { hip: number[]; tl: number; tu: number; hd: number; nt: number; ns: number; ft: number; fs: number; nu: number; na: number; fu: number; fa: number };
type Entry = { a: Pose; b: Pose; wall: number | null };
const DATA = POSES as unknown as Record<string, Entry>;

const LEN = { tl: 16, tu: 16, neck: 13, head: 7, thigh: 23, shin: 23, ua: 17, fa: 16 };
const KEYS = ['tl', 'tu', 'hd', 'nt', 'ns', 'ft', 'fs', 'nu', 'na', 'fu', 'fa'] as const;

function mix(a: Pose, b: Pose, t: number): Pose {
  const o: any = { hip: [a.hip[0] + (b.hip[0] - a.hip[0]) * t, a.hip[1] + (b.hip[1] - a.hip[1]) * t] };
  for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
}

function step(p: number[], deg: number, l: number) {
  const r = (deg * Math.PI) / 180;
  return [p[0] + l * Math.cos(r), p[1] + l * Math.sin(r)];
}

function joints(s: Pose) {
  const hip = s.hip;
  const mid = step(hip, s.tl, LEN.tl);
  const neck = step(mid, s.tu, LEN.tu);
  const head = step(neck, s.hd, LEN.neck);
  const nk = step(hip, s.nt, LEN.thigh), na = step(nk, s.ns, LEN.shin);
  const fk = step(hip, s.ft, LEN.thigh), fa = step(fk, s.fs, LEN.shin);
  const ne = step(neck, s.nu, LEN.ua), nw = step(ne, s.na, LEN.fa);
  const fe = step(neck, s.fu, LEN.ua), fw = step(fe, s.fa, LEN.fa);
  return { hip, mid, neck, head, nk, na, fk, fa, ne, nw, fe, fw };
}

type Props = {
  move: string;
  size?: number;
  playing?: boolean;
  period?: number; // seconds per rep
  still?: 'a' | 'b';
  dark?: boolean;
};

export function Figure({ move, size = 200, playing = false, period = 3, still = 'b', dark = false }: Props) {
  const e = DATA[move];
  const [t, setT] = useState(still === 'a' ? 0 : 1);
  const start = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      setT(still === 'a' ? 0 : 1);
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (start.current == null) start.current = now;
      if (now - last > 33) {
        last = now;
        const ph = ((now - start.current) / 1000 / period) * Math.PI * 2;
        setT((1 - Math.cos(ph)) / 2);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, period, still]);

  if (!e) return null;
  const j = joints(mix(e.a, e.b, t));
  const near = dark ? '#F6E3D8' : C.figure;
  const far = dark ? '#B98673' : C.figureFar;
  const L = (a: number[], b: number[], col: string, w = 7) => (
    <Line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />
  );
  const h = size * (110 / 170);
  return (
    <Svg width={size} height={h} viewBox="15 18 170 110">
      <Rect x={22} y={119} width={156} height={5} rx={2.5} fill={dark ? '#4A372F' : C.mat} />
      {e.wall != null && <Rect x={e.wall} y={22} width={4} height={98} rx={2} fill={dark ? '#4A372F' : C.wall} />}
      {L(j.hip, j.fk, far)}
      {L(j.fk, j.fa, far)}
      {L(j.neck, j.fe, far, 6)}
      {L(j.fe, j.fw, far, 6)}
      {L(j.hip, j.mid, near, 8.5)}
      {L(j.mid, j.neck, near, 8.5)}
      {L(j.hip, j.nk, near)}
      {L(j.nk, j.na, near)}
      {L(j.neck, j.ne, near, 6)}
      {L(j.ne, j.nw, near, 6)}
      <Circle cx={j.head[0]} cy={j.head[1]} r={LEN.head} fill={near} />
    </Svg>
  );
}
