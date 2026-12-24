import * as Location from 'expo-location';
import type { Place } from './times';

export type GpsResult = { ok: true; place: Place } | { ok: false; why: 'denied' | 'failed' };

// Coordinates stay on the phone. Only the town name is looked up, through Apple's geocoder.
export async function gpsPlace(ask: boolean): Promise<GpsResult> {
  try {
    let perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted && ask && perm.canAskAgain) perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return { ok: false, why: 'denied' };
    const pos =
      (await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null),
        new Promise<null>((r) => setTimeout(() => r(null), 12000)),
      ])) ?? (await Location.getLastKnownPositionAsync().catch(() => null));
    if (!pos) return { ok: false, why: 'failed' };
    const { latitude: lat, longitude: lng } = pos.coords;
    let name = 'My location';
    let country: string | null = null;
    try {
      const [g] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      name = g?.city ?? g?.subregion ?? g?.region ?? name;
      country = g?.isoCountryCode ?? null;
    } catch {}
    return { ok: true, place: { name, country, lat, lng, tz: null, source: 'gps' } };
  } catch {
    return { ok: false, why: 'failed' };
  }
}
