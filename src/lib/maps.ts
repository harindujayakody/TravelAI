import { Linking } from 'react-native';
import { type Place, placeById } from '@/data/places';
import type { Stop } from '@/data/trips';

/** OpenFreeMap: OpenStreetMap data, free for apps, no key. It asks for its credit to stay visible on the map. */
export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
type Bounds = [west: number, south: number, east: number, north: number];
/** How far the map can be dragged. */
export const SRI_LANKA: Bounds = [77.5, 4.5, 84, 11.5];

/** The area around some places, never so small that one place fills the map. */
export function boundsOf(places: Pick<Place, 'lng' | 'lat'>[]): Bounds {
  const lngs = places.map((p) => p.lng);
  const lats = places.map((p) => p.lat);
  return [Math.min(...lngs) - 0.05, Math.min(...lats) - 0.05, Math.max(...lngs) + 0.05, Math.max(...lats) + 0.05];
}

function point(stop: Pick<Stop, 'placeId' | 'name'>) {
  const place = stop.placeId ? placeById[stop.placeId] : undefined;
  return place ? `${place.name}, ${place.area}, Sri Lanka` : `${stop.name}, Sri Lanka`;
}

export function openPlace(placeId: string) {
  return Linking.openURL('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point({ placeId, name: '' })));
}

// shortcut: Google Maps links take about 9 stops between start and end, split the route if tours get longer
export function openRoute(stops: Stop[]) {
  const points = stops.map(point);
  const query = new URLSearchParams({ api: '1', travelmode: 'driving', destination: points[points.length - 1] });
  if (points.length > 1) query.set('origin', points[0]);
  if (points.length > 2) query.set('waypoints', points.slice(1, -1).slice(0, 9).join('|'));
  return Linking.openURL('https://www.google.com/maps/dir/?' + query.toString());
}
