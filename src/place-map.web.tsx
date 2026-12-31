import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { type Drive, planDrive } from '@/lib/drive';
import { boundsOf, MAP_STYLE, SRI_LANKA } from '@/lib/maps';
import type { PlaceMapProps } from '@/place-map';
import { t } from '@/strings';
import { color, radius, type } from '@/theme';
import { Button } from '@/ui';
import { useDrive } from '@/use-drive';

const picture = (require('../assets/objects/van.webp') as { uri: string }).uri;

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
  const drive = useMemo(() => planDrive(order.split(',')), [order]);
  const area = boundsOf([...shown, ...(drive?.legs ?? []).flatMap((x) => x.points.map(([lng, lat]) => ({ lng, lat })))]);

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
      {map && loaded && drive ? <Van key={`${order} ${run}`} map={map} drive={drive} onEnd={() => setEnded(true)} /> : null}
      {drive && ended ? <Button icon="replay" label={t.tour.replay} onPress={() => { setEnded(false); setRun(run + 1); }} /> : null}
      {failed ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{t.places.mapFailed}</Text> : null}
    </View>
  );
}

/** The road drawn so far, and the van at the end of it. */
function Van({ map, drive, onEnd }: { map: maplibregl.Map; drive: Drive; onEnd: () => void }) {
  const { line, at, west, bounce, beside } = useDrive(drive, onEnd);
  const van = useRef<maplibregl.Marker>(null);

  useEffect(() => {
    map.addSource('road', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const layout = { 'line-cap': 'round', 'line-join': 'round' } as const;
    map.addLayer({ id: 'road-edge', type: 'line', source: 'road', layout, paint: { 'line-color': color.card, 'line-width': 9 } });
    map.addLayer({ id: 'road-line', type: 'line', source: 'road', layout, paint: { 'line-color': color.cobalt, 'line-width': 5 } });
    const box = document.createElement('div');
    box.style.pointerEvents = 'none';
    const img = document.createElement('img');
    img.src = picture;
    img.alt = '';
    img.width = 48;
    box.append(img);
    van.current = new maplibregl.Marker({ element: box, anchor: 'bottom' }).setLngLat(drive.legs[0].points[0]).addTo(map);
    return () => {
      van.current?.remove();
      // Leaving the page removes the whole map first.
      if (!map.style) return;
      map.removeLayer('road-line').removeLayer('road-edge').removeSource('road');
    };
  }, [map, drive]);

  useEffect(() => {
    map.getSource<maplibregl.GeoJSONSource>('road')?.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } });
    van.current?.setLngLat(at);
    const img = van.current?.getElement().firstElementChild as HTMLElement | null;
    if (img) img.style.transform = `translate(${beside}px, ${bounce}px) scaleX(${west ? -1 : 1})`;
  });
  return null;
}
