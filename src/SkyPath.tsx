// The sun's height over the chosen place through today, midnight to midnight,
// with each prayer sitting on the line at its real time.
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText, ClipPath } from 'react-native-svg';
import { PRAYER_NAME, PRAYERS, sunAltitude, valid, type Day, type Place, type PrayerId } from './lib/times';
import { FONT, type Theme } from './theme';

export function SkyPath({ width, height, day, place, at, next, theme }: { width: number; height: number; day: Day; place: Place; at: Date; next: PrayerId | null; theme: Theme }) {
  if (!valid(day.dhuhr) || width < 10) return null;
  const noon = day.dhuhr.getTime();
  const midnight = noon - 12 * 3600000;
  const top = 34;
  const bottom = height - 26;
  const alt = (min: number) => sunAltitude(place.lat, day.ymd, min - 720);
  const hi = Math.max(alt(720), 12);
  const lo = Math.min(alt(0), -12);
  const x = (min: number) => (min / 1440) * width;
  const y = (min: number) => top + ((hi - alt(min)) / (hi - lo)) * (bottom - top);
  const horizon = top + (hi / (hi - lo)) * (bottom - top);
  let d = '';
  for (let m = 0; m <= 1440; m += 12) d += `${m ? 'L' : 'M'}${x(m).toFixed(1)} ${y(m).toFixed(1)}`;
  const minOf = (t: Date) => Math.min(1430, Math.max(10, (t.getTime() - midnight) / 60000));
  const now = (((at.getTime() - midnight) / 60000) % 1440 + 1440) % 1440;
  const label: Partial<Record<PrayerId, { dx: number; dy: number; a: 'start' | 'middle' | 'end' }>> = {
    fajr: { dx: -8, dy: -10, a: 'end' }, dhuhr: { dx: 0, dy: -14, a: 'middle' }, asr: { dx: 11, dy: -5, a: 'start' }, maghrib: { dx: 11, dy: -6, a: 'start' }, isha: { dx: 12, dy: 3, a: 'start' },
  };
  return (
    <Svg width={width} height={height} accessibilityLabel="The sun's path today with the prayer times marked on it">
      <Defs>
        <LinearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#15204F" stopOpacity={0.62} />
          <Stop offset="1" stopColor="#0D1539" stopOpacity={0.86} />
        </LinearGradient>
        <ClipPath id="done"><Rect x={0} y={0} width={x(now)} height={height} /></ClipPath>
      </Defs>
      <Rect x={0} y={horizon} width={width} height={height - horizon} fill="url(#ground)" />
      <Line x1={0} x2={width} y1={horizon} y2={horizon} stroke="#fff" strokeOpacity={0.45} strokeWidth={1} />
      <Path d={d} stroke="#fff" strokeOpacity={0.38} strokeWidth={2} fill="none" />
      <G clipPath="url(#done)"><Path d={d} stroke="#fff" strokeOpacity={0.95} strokeWidth={2.5} fill="none" /></G>
      {PRAYERS.map((p) => {
        if (!valid(day[p])) return null;
        const m = minOf(day[p]);
        const on = p === next;
        return (
          <G key={p}>
            <Circle cx={x(m)} cy={y(m)} r={on ? 6.5 : 4.5} fill={day[p] <= at || on ? '#fff' : theme.sky[1]} stroke="#fff" strokeWidth={2} />
          </G>
        );
      })}
      <Circle cx={x(now)} cy={y(now)} r={17} fill={theme.sun} opacity={0.28} />
      <Circle cx={x(now)} cy={y(now)} r={9.5} fill={theme.sun} />
      {PRAYERS.map((p) => {
        if (!valid(day[p])) return null;
        const px = x(minOf(day[p]));
        const py = y(minOf(day[p]));
        // Keep names on screen when a prayer is close to midnight.
        const l = p === 'fajr' && px < 48 ? { dx: 11, dy: 5, a: 'start' as const } : p !== 'fajr' && p !== 'dhuhr' && px > width - 62 ? { dx: -11, dy: p === 'isha' ? 5 : -5, a: 'end' as const } : label[p]!;
        const underSun = Math.hypot(px + l.dx + (l.a === 'start' ? 12 : 0) - x(now), py + l.dy - 4 - y(now)) < 26;
        return (
          <SvgText key={p} x={px + l.dx + (underSun && l.a === 'start' ? 14 : 0)} y={py + l.dy - (underSun ? 9 : 0)} textAnchor={l.a} fill="#fff" fontSize={12} fontFamily={p === next ? FONT.bold : FONT.medium}>
            {PRAYER_NAME[p]}
          </SvgText>
        );
      })}
    </Svg>
  );
}
