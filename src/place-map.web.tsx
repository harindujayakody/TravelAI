import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { boundsOf, MAP_STYLE, SRI_LANKA } from '@/lib/maps';
import { drawn, planRoute, type Route } from '@/lib/route';
import type { PlaceMapProps } from '@/place-map';
import { t } from '@/strings';
import { color, radius, type } from '@/theme';
import { Button } from '@/ui';
import { useRouteLine } from '@/use-route-line';

const padding = { top: 56, right: 40, bottom: 72, left: 40 }; // clear of the buttons and the map credit

/** The browser version, used for previews. Phones use place-map.tsx. */
export function PlaceMap({ shown, picked, onPick, route }: PlaceMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map>();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [run, setRun] = useState(0);
  const [ended, setEnded] = useState(false);
  const ids = shown.map((p) => p.id).join();
  const order = route?.join() ?? '';
  const path = useMemo(() => planRoute(order.split(',')), [order]);
  const area = boundsOf([...shown, ...(path?.points ?? []).map(([lng, lat]) => ({ lng, lat }))]);

  useEffect(() => {
    const next = new maplibregl.Map({ container: box.current!, style: MAP_STYLE, bounds: area, fitBoundsOptions: { padding }, maxBounds: SRI_LANKA, scrollZoom: false, dragRotate: false });
    next.addControl(new maplibregl.NavigationControl({ showCompass: false }));
    next.on('error', () => setFailed(!next.isStyleLoaded()));
    next.on('load', () => { setFailed(false); setLoaded(true); });
    setMap(next);
    return () => next.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map?.fitBounds(area, { padding, duration: 400 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, ids]);

  useEffect(() => {
    if (!map) return;
    const pins = shown.map((p) => {
      const on = p.id === picked;
      const pin = new maplibregl.Marker({ color: on ? color.warn : color.cobalt, scale: on ? 1.3 : 1 }).setLngLat([p.lng, p.lat]).addTo(map);
      const el = pin.getElement();
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${p.name}, ${p.area}`);
      el.tabIndex = 0;
      el.style.cursor = 'pointer';
      if (on) el.style.zIndex = '1';
      el.onclick = () => onPick(p.id);
      el.onkeydown = (e) => {
        if (e.key === 'Enter') onPick(p.id);
      };
      return pin;
    });
    return () => pins.forEach((pin) => pin.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, ids, picked]);

  return (
    <View>
      <div ref={box} style={{ height: 420, borderRadius: radius.card, overflow: 'hidden' }} />
      {map && loaded && path ? <Line key={`${order} ${run}`} map={map} route={path} onEnd={() => setEnded(true)} /> : null}
      {path && ended ? <Button icon="replay" label={t.tour.replay} onPress={() => { setEnded(false); setRun(run + 1); }} /> : null}
      {failed ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{t.places.mapFailed}</Text> : null}
    </View>
  );
}

/** The road, coloured in from start to end. */
function Line({ map, route, onEnd }: { map: maplibregl.Map; route: Route; onEnd: () => void }) {
  const part = useRouteLine(route, onEnd);

  useEffect(() => {
    map.addSource('road', { type: 'geojson', lineMetrics: true, data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.points } } });
    const layout = { 'line-cap': 'round', 'line-join': 'round' } as const;
    map.addLayer({ id: 'road-edge', type: 'line', source: 'road', layout, paint: { 'line-width': 8, 'line-gradient': drawn(0, color.card) } });
    map.addLayer({ id: 'road-line', type: 'line', source: 'road', layout, paint: { 'line-width': 4.5, 'line-gradient': drawn(0, color.cobalt) } });
    return () => {
      // Leaving the page removes the whole map first.
      if (map.style) map.removeLayer('road-line').removeLayer('road-edge').removeSource('road');
    };
  }, [map, route]);

  useEffect(() => {
    map.setPaintProperty('road-edge', 'line-gradient', drawn(part, color.card));
    map.setPaintProperty('road-line', 'line-gradient', drawn(part, color.cobalt));
  }, [map, part]);
  return null;
}
