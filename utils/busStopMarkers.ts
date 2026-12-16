import { BusRoute, BusStopMarker } from '../types/bus';

function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371000;

  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(haversine));
}

export function mergeNearbyBusStops(stops: BusStopMarker[], maxDistanceMeters = 50): BusStopMarker[] {
  const groups = new Map<string, BusStopMarker[]>();

  for (const stop of stops) {
    const key = stop.name.trim().toLowerCase();
    const group = groups.get(key) ?? [];
    group.push(stop);
    groups.set(key, group);
  }

  const merged: BusStopMarker[] = [];

  for (const group of groups.values()) {
    if (group.length === 1) {
      merged.push(group[0]);
      continue;
    }

    const nextGroup: BusStopMarker[] = [];
    for (const stop of group) {
      const existing = nextGroup.find((candidate) =>
        distanceMeters(candidate, stop) <= maxDistanceMeters
      );

      if (existing) {
        const midpoint = {
          latitude: (existing.latitude + stop.latitude) / 2,
          longitude: (existing.longitude + stop.longitude) / 2,
        };

        const mergedStop: BusStopMarker = {
          ...existing,
          latitude: midpoint.latitude,
          longitude: midpoint.longitude,
          id: `${existing.routeNo}-${existing.name}-${nextGroup.length}`,
        };
        const index = nextGroup.indexOf(existing);
        nextGroup[index] = mergedStop;
      } else {
        nextGroup.push(stop);
      }
    }

    merged.push(...nextGroup);
  }

  return merged;
}

export function buildRouteStopMarkers(
  routes: BusRoute[],
  routeNames: Record<string, { origin: string; destination: string }> = {},
  maxDistanceMeters = 50
): BusStopMarker[] {
  const markers: BusStopMarker[] = [];

  for (const route of routes) {
    const names = routeNames[route.routeNo] ?? {
      origin: route.routeNo,
      destination: route.routeNo,
    };

    const first = route.coordinates[0];
    const last = route.coordinates[route.coordinates.length - 1];

    if (first) {
      markers.push({
        id: `${route.routeNo}-origin`,
        name: names.origin,
        routeNo: route.routeNo,
        latitude: first.latitude,
        longitude: first.longitude,
      });
    }

    if (last) {
      markers.push({
        id: `${route.routeNo}-destination`,
        name: names.destination,
        routeNo: route.routeNo,
        latitude: last.latitude,
        longitude: last.longitude,
      });
    }
  }

  return mergeNearbyBusStops(markers, maxDistanceMeters);
}
