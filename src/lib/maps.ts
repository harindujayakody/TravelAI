import { Linking } from 'react-native';
import { placeById } from '@/data/places';
import type { Stop } from '@/data/trips';

function point(stop: Pick<Stop, 'placeId' | 'name'>) {
  const place = stop.placeId ? placeById[stop.placeId] : undefined;
  return place ? `${place.lat},${place.lng}` : `${stop.name}, Sri Lanka`;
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
