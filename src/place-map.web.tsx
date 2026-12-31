import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { boundsOf, MAP_STYLE, SRI_LANKA } from '@/lib/maps';
import type { PlaceMapProps } from '@/place-map';
import { t } from '@/strings';
import { color, radius, type } from '@/theme';

const padding = { top: 56, right: 40, bottom: 72, left: 40 }; // clear of the buttons and the map credit

/** The browser version, used for previews. Phones use place-map.tsx. */
export function PlaceMap({ shown, picked, onPick }: PlaceMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map>();
  const [failed, setFailed] = useState(false);
  const ids = shown.map((p) => p.id).join();

  useEffect(() => {
    const next = new maplibregl.Map({ container: box.current!, style: MAP_STYLE, bounds: boundsOf(shown), fitBoundsOptions: { padding }, maxBounds: SRI_LANKA, scrollZoom: false, dragRotate: false });
    next.addControl(new maplibregl.NavigationControl({ showCompass: false }));
    next.on('error', () => setFailed(!next.isStyleLoaded()));
    next.on('load', () => setFailed(false));
    setMap(next);
    return () => next.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map?.fitBounds(boundsOf(shown), { padding, duration: 400 });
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
      {failed ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{t.places.mapFailed}</Text> : null}
    </View>
  );
}
