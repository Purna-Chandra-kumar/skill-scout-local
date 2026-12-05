export const RADIUS_OPTIONS_KM = [2, 5, 10, 20] as const;
export type SearchRadiusKm = (typeof RADIUS_OPTIONS_KM)[number];

export const WORKER_LOCATION_STALE_MS = 3 * 60 * 1000;
export const WORKER_LOCATION_MIN_MOVE_METERS = 25;
export const WORKER_LOCATION_MIN_UPDATE_MS = 60 * 1000;

export type Coordinates = { latitude: number; longitude: number };

export function isValidCoordinates(
  value: Partial<Coordinates> | null | undefined,
): value is Coordinates {
  return (
    value !== null &&
    value !== undefined &&
    typeof value.latitude === "number" &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    value.latitude >= -90 &&
    value.latitude <= 90 &&
    value.longitude >= -180 &&
    value.longitude <= 180
  );
}

export function radiusToMeters(radiusKm: number): number | null {
  return RADIUS_OPTIONS_KM.includes(radiusKm as SearchRadiusKm) ? radiusKm * 1000 : null;
}

export function distanceInMeters(from: Coordinates, to: Coordinates): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const fromLatitude = radians(from.latitude);
  const toLatitude = radians(to.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;

  return 6_371_000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function sortByDistance<T extends { distance_meters: number }>(workers: T[]): T[] {
  return [...workers].sort((a, b) => a.distance_meters - b.distance_meters);
}

export function isLocationFresh(updatedAt: string, now = Date.now()): boolean {
  const timestamp = Date.parse(updatedAt);
  return Number.isFinite(timestamp) && timestamp <= now && now - timestamp < WORKER_LOCATION_STALE_MS;
}