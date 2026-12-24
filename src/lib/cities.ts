import raw from '../data/cities.json';
import { zoneSupported, type Place } from './times';

type Row = [string, string | 0, string, number, number, number, number];
const data = raw as unknown as { zones: string[]; countries: [string, string][]; rows: Row[] };
export type City = Place & { label: string };

// Older and newer names of the same zone, in case the phone knows only one of them.
const ALIAS: Record<string, string> = { 'Asia/Kolkata': 'Asia/Calcutta', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Kathmandu': 'Asia/Katmandu', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Yangon': 'Asia/Rangoon', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Ho_Chi_Minh': 'Asia/Saigon', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Europe/Kiev': 'Europe/Kyiv', 'Europe/Kyiv': 'Europe/Kiev' };
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f'’-]/g, '').toLowerCase();
// Common spellings that the city list writes differently.
const SPELL: Record<string, string> = { mecca: 'makkah', madinah: 'medina', 'al madinah': 'medina' };

export function searchCities(q: string, limit = 30): City[] {
  let needle = plain(q.trim());
  if (SPELL[needle] && !data.rows.some((r) => plain(r[0]) === needle)) needle = SPELL[needle];
  const starts: City[] = [];
  const has: City[] = [];
  for (const r of data.rows) {
    const [code, country] = data.countries[r[3]];
    const n = plain(r[0]);
    const hit = !needle || n.startsWith(needle) || (r[1] && plain(r[1]).startsWith(needle));
    if (!hit && !(needle.length > 2 && (n.includes(needle) || plain(country).startsWith(needle)))) continue;
    let tz = data.zones[r[6]];
    if (!zoneSupported(tz) && ALIAS[tz]) tz = ALIAS[tz];
    if (!zoneSupported(tz)) continue;
    const c: City = { name: r[0], country: code, lat: r[4], lng: r[5], tz, source: 'city', label: r[2] && r[2] !== r[0] ? `${r[2]}, ${country}` : country };
    (hit ? starts : has).push(c);
    if (starts.length >= limit) break;
  }
  return [...starts, ...has].slice(0, limit);
}
