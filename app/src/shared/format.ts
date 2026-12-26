import * as Location from 'expo-location';

export function formatCoords(lat: number | null, long: number | null) {
  if (lat == null || long == null) return 'No GPS saved';
  return `${lat.toFixed(4)}, ${long.toFixed(4)}`;
}

export function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const placeCache = new Map<string, string>();

/** A friendly place name like "Newport, Oregon". Null if unknown or offline. */
export async function placeName(
  lat: number | null,
  long: number | null,
): Promise<string | null> {
  if (lat == null || long == null) return null;
  const key = `${lat.toFixed(4)},${long.toFixed(4)}`;
  const cached = placeCache.get(key);
  if (cached) return cached;
  try {
    const [spot] = await Location.reverseGeocodeAsync({latitude: lat, longitude: long});
    if (!spot) return null;
    const town = spot.city || spot.subregion;
    const name = [town, spot.region || spot.country].filter(Boolean).join(', ');
    if (!name) return null;
    placeCache.set(key, name);
    return name;
  } catch {
    return null; // offline: try again next time
  }
}
