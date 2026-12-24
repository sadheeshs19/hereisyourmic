// Prayer times, worked out on the phone with the open-source Adhan library
// (github.com/batoulapps/adhan-js, MIT). No network needed.
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes, Qibla } from 'adhan';
import { hijriFor } from './hijri.ts';

export type PrayerId = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const ROWS: PrayerId[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
// Sunrise ends the Fajr period; it is a marker, not a prayer.
export const PRAYERS: PrayerId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const PRAYER_NAME: Record<PrayerId, string> = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };

export type MethodId =
  | 'MuslimWorldLeague' | 'NorthAmerica' | 'MoonsightingCommittee' | 'Egyptian' | 'Karachi' | 'UmmAlQura'
  | 'Dubai' | 'Qatar' | 'Kuwait' | 'Singapore' | 'Turkey' | 'Tehran';

export const METHODS: { id: MethodId; name: string; note: string }[] = [
  { id: 'MuslimWorldLeague', name: 'Muslim World League', note: 'Fajr 18°, Isha 17°' },
  { id: 'NorthAmerica', name: 'ISNA (North America)', note: 'Fajr 15°, Isha 15°' },
  { id: 'MoonsightingCommittee', name: 'Moonsighting Committee', note: '18° with seasonal adjustment' },
  { id: 'Egyptian', name: 'Egyptian General Authority', note: 'Fajr 19.5°, Isha 17.5°' },
  { id: 'Karachi', name: 'University of Islamic Sciences, Karachi', note: 'Fajr 18°, Isha 18°' },
  { id: 'UmmAlQura', name: 'Umm al-Qura, Makkah', note: 'Fajr 18.5°, Isha 90 min after Maghrib (120 in Ramadan)' },
  { id: 'Dubai', name: 'United Arab Emirates', note: 'Fajr 18.2°, Isha 18.2°' },
  { id: 'Qatar', name: 'Qatar', note: 'Fajr 18°, Isha 90 min after Maghrib' },
  { id: 'Kuwait', name: 'Kuwait', note: 'Fajr 18°, Isha 17.5°' },
  { id: 'Singapore', name: 'Singapore, Malaysia, Indonesia', note: 'Fajr 20°, Isha 18°' },
  { id: 'Turkey', name: 'Türkiye (Diyanet, approximate)', note: 'Fajr 18°, Isha 17°, with offsets' },
  { id: 'Tehran', name: 'University of Tehran', note: 'Fajr 17.7°, Isha 14°, Maghrib 4.5°' },
];

const BY_COUNTRY: Record<string, MethodId> = {
  US: 'NorthAmerica', CA: 'NorthAmerica', GB: 'MoonsightingCommittee', IE: 'MoonsightingCommittee',
  SA: 'UmmAlQura', YE: 'UmmAlQura', AE: 'Dubai', QA: 'Qatar', KW: 'Kuwait', TR: 'Turkey', IR: 'Tehran',
  EG: 'Egyptian', SD: 'Egyptian', LY: 'Egyptian', SY: 'Egyptian', LB: 'Egyptian', IQ: 'Egyptian',
  PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi',
  SG: 'Singapore', MY: 'Singapore', ID: 'Singapore', BN: 'Singapore',
};
export function suggestedMethod(country?: string | null): MethodId {
  return BY_COUNTRY[(country ?? '').toUpperCase()] ?? 'MuslimWorldLeague';
}

export type AsrRule = 'standard' | 'hanafi';
export type Offsets = Partial<Record<PrayerId, number>>;
export type Place = { name: string; country: string | null; lat: number; lng: number; tz: string | null; source: 'gps' | 'city' };
export type Calc = { method: MethodId; asr: AsrRule; offsets: Offsets; hijriShift: number };
export type Day = Record<PrayerId, Date> & { ymd: Ymd };
export type Ymd = { y: number; m: number; d: number };

// --- time zones: tz null means "the phone's own zone" (used with GPS) ---
const fmtCache: Record<string, Intl.DateTimeFormat | null> = {};
function zoneFmt(tz: string) {
  if (!(tz in fmtCache)) {
    try {
      fmtCache[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
      });
    } catch {
      fmtCache[tz] = null;
    }
  }
  return fmtCache[tz];
}
export function zoneSupported(tz: string | null) {
  return tz === null || zoneFmt(tz) !== null;
}
export type Wall = Ymd & { h: number; min: number; sec: number };
export function wall(date: Date, tz: string | null): Wall {
  const f = tz ? zoneFmt(tz) : null;
  if (!f) return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), h: date.getHours(), min: date.getMinutes(), sec: date.getSeconds() };
  const [m, d, y, h, min, sec] = (f.format(date).match(/\d+/g) ?? []).map(Number);
  return { y, m, d, h: h % 24, min, sec };
}
export function addDays(v: Ymd, n: number): Ymd {
  const t = new Date(Date.UTC(v.y, v.m - 1, v.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export function weekday(v: Ymd) {
  return new Date(Date.UTC(v.y, v.m - 1, v.d)).getUTCDay();
}
export function clock(date: Date, tz: string | null, h24: boolean) {
  if (!valid(date)) return '–';
  const w = wall(date, tz);
  const mm = `${w.min}`.padStart(2, '0');
  if (h24) return `${`${w.h}`.padStart(2, '0')}:${mm}`;
  return `${w.h % 12 === 0 ? 12 : w.h % 12}:${mm} ${w.h < 12 ? 'AM' : 'PM'}`;
}
export function valid(d?: Date | null): d is Date {
  return !!d && !Number.isNaN(d.getTime());
}

// --- the calculation ---
export function dayTimes(place: Place, calc: Calc, ymd: Ymd): Day {
  const coords = new Coordinates(place.lat, place.lng);
  const p = CalculationMethod[calc.method]();
  // The UAE's official 2026 timetable uses 1 minute here; adhan 4.4.6 still has the older 3.
  if (calc.method === 'Dubai') p.methodAdjustments.asr = 1;
  p.madhab = calc.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  p.highLatitudeRule = HighLatitudeRule.recommended(coords);
  p.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  const extra = calc.method === 'UmmAlQura' && hijriFor(ymd, calc.hijriShift)?.m === 9 ? 30 : 0;
  for (const r of ROWS) p.adjustments[r] = (calc.offsets[r] ?? 0) + (r === 'isha' ? extra : 0);
  // Adhan reads only the calendar date from this value.
  const t = new PrayerTimes(coords, new Date(ymd.y, ymd.m - 1, ymd.d, 12), p);
  return { ymd, fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
}

export type Now = { today: Day; tomorrow: Day; period: PrayerId; next: PrayerId; nextAt: Date; nextIsTomorrow: boolean };
export function nowState(place: Place, calc: Calc, at: Date): Now {
  const ymd = wall(at, place.tz);
  const today = dayTimes(place, calc, { y: ymd.y, m: ymd.m, d: ymd.d });
  const tomorrow = dayTimes(place, calc, addDays(today.ymd, 1));
  let period: PrayerId = 'isha';
  for (const r of ROWS) if (valid(today[r]) && today[r] <= at) period = r;
  // In high-latitude summers Isha can fall after midnight and belong to the day before.
  const lastIsha = dayTimes(place, calc, addDays(today.ymd, -1)).isha;
  if (valid(lastIsha) && lastIsha > at) return { today, tomorrow, period: 'maghrib', next: 'isha', nextAt: lastIsha, nextIsTomorrow: false };
  const next = PRAYERS.find((r) => valid(today[r]) && today[r] > at);
  return next
    ? { today, tomorrow, period, next, nextAt: today[next], nextIsTomorrow: false }
    : { today, tomorrow, period: 'isha', next: 'fajr', nextAt: tomorrow.fajr, nextIsTomorrow: true };
}

export function countdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (total < 1) return 'now';
  return h ? `${h} h ${m} min` : `${m} min`;
}

// --- sun path for the sky drawing: altitude in degrees at a given instant ---
export function sunAltitude(lat: number, ymd: Ymd, minutesFromNoon: number) {
  const day = Math.floor((Date.UTC(ymd.y, ymd.m - 1, ymd.d) - Date.UTC(ymd.y, 0, 0)) / 86400000);
  const rad = Math.PI / 180;
  const decl = -23.44 * Math.cos(rad * (360 / 365.24) * (day + 10));
  const s = Math.sin(lat * rad) * Math.sin(decl * rad) + Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos((minutesFromNoon / 4) * rad);
  return Math.asin(s) / rad;
}

// --- qibla: great-circle bearing from true north to the Kaaba ---
export function qiblaBearing(lat: number, lng: number) {
  return Qibla(new Coordinates(lat, lng));
}
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = Math.PI / 180;
  const h = Math.sin(((bLat - aLat) * r) / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLng - aLng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const KAABA = { lat: 21.4225241, lng: 39.8261818 };
