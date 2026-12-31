import { Camera, type CameraRef, GeoJSONSource, Layer, Map, Marker } from '@maplibre/maplibre-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Place } from '@/data/places';
import { type Drive, planDrive } from '@/lib/drive';
import { boundsOf, MAP_STYLE, SRI_LANKA } from '@/lib/maps';
import { Thing } from '@/objects';
import { t } from '@/strings';
import { color, radius, space, type } from '@/theme';
import { Icon, type IconName } from '@/ui';
import { useDrive } from '@/use-drive';

export type PlaceMapProps = { shown: Place[]; picked?: string | null; onPick: (id: string) => void; /** Place ids in order. A van drives them once, drawing the road behind it. */ route?: string[] };
const padding = { top: 56, right: 32, bottom: 32, left: 32 };

/** OpenStreetMap map with a pin per place. Browsers use place-map.web.tsx. */
export function PlaceMap({ shown, picked, onPick, route }: PlaceMapProps) {
  const camera = useRef<CameraRef>(null);
  const zoom = useRef(6);
  const [loaded, setLoaded] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [late, setLate] = useState(false);
  const [run, setRun] = useState(0);
  const [ended, setEnded] = useState(false);
  const ids = shown.map((p) => p.id).join();
  const order = route?.join() ?? '';
  const drive = useMemo(() => planDrive(order.split(',')), [order]);
  const area = boundsOf([...shown, ...(drive?.legs ?? []).flatMap((x) => x.points.map(([lng, lat]) => ({ lng, lat })))]);

  useEffect(() => {
    camera.current?.fitBounds(area, { padding, duration: 400 });
    // Only a different set of places moves the map, not every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  // With no internet MapLibre keeps waiting and reports no error, so a map that is late counts as failed until it arrives.
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // The picked pin is drawn last, so neighbours never cover it.
  const pins = [...shown].sort((a, b) => Number(a.id === picked) - Number(b.id === picked));

  return (
    <View style={local.frame}>
      <Map
        style={local.map}
        mapStyle={MAP_STYLE}
        androidView="texture"
        // Without dragPan spelled out, dragging the map on Android scrolls the page instead.
        dragPan
        logo={false}
        touchRotate={false}
        touchPitch={false}
        onRegionDidChange={(e) => {
          zoom.current = e.nativeEvent.zoom;
        }}
        onDidFinishLoadingStyle={() => setLoaded(true)}
        onDidFinishRenderingMapFully={() => setDrawn(true)}
        onDidFailLoadingMap={() => setLate(true)}
      >
        <Camera ref={camera} initialViewState={{ bounds: area, padding }} maxBounds={SRI_LANKA} minZoom={5} maxZoom={17} />
        {pins.map((p) => (
          <Marker key={p.id} id={p.id} lngLat={[p.lng, p.lat]} anchor="bottom" onPress={() => onPick(p.id)}>
            {/* Android never delivers taps to a button inside a Marker, so the Marker handles them. */}
            <View accessible accessibilityRole="button" accessibilityLabel={`${p.name}, ${p.area}`} accessibilityState={{ selected: p.id === picked }} style={local.pin}>
              <Icon name="map-marker" size={p.id === picked ? 44 : 34} tint={p.id === picked ? color.warn : color.cobalt} />
            </View>
          </Marker>
        ))}
        {/* The van waits for the map under it, but not for ever on a slow connection. */}
        {drive && loaded && (drawn || late) ? <Van key={`${order} ${run}`} drive={drive} onEnd={() => setEnded(true)} /> : null}
      </Map>
      <View style={local.zoom}>
        <ZoomButton icon="plus" label={t.places.zoomIn} onPress={() => camera.current?.zoomTo(zoom.current + 1, { duration: 200 })} />
        <ZoomButton icon="minus" label={t.places.zoomOut} onPress={() => camera.current?.zoomTo(zoom.current - 1, { duration: 200 })} />
      </View>
      {drive && ended ? <View style={local.replay}><ZoomButton icon="replay" label={t.tour.replay} onPress={() => { setEnded(false); setRun(run + 1); }} /></View> : null}
      <Text pointerEvents="none" style={[type.small, local.credit]}>{t.places.mapCredit}</Text>
      {late && !loaded ? <Text accessibilityRole="alert" style={[type.body, local.failed]}>{t.places.mapFailed}</Text> : null}
    </View>
  );
}

/** The road drawn so far, and the van at the end of it. */
function Van({ drive, onEnd }: { drive: Drive; onEnd: () => void }) {
  const { line, at, west, bounce, beside } = useDrive(drive, onEnd);
  return (
    <>
      <GeoJSONSource id="road" data={{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } }}>
        <Layer id="road-edge" type="line" layout={{ 'line-cap': 'round', 'line-join': 'round' }} paint={{ 'line-color': color.card, 'line-width': 9 }} />
        <Layer id="road-line" type="line" layout={{ 'line-cap': 'round', 'line-join': 'round' }} paint={{ 'line-color': color.cobalt, 'line-width': 5 }} />
      </GeoJSONSource>
      <Marker id="van" lngLat={at} anchor="bottom">
        <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={local.van}>
          <View style={{ transform: [{ translateX: beside }, { translateY: bounce }, { scaleX: west ? -1 : 1 }] }}><Thing name="van" size={52} /></View>
        </View>
      </Marker>
    </>
  );
}

function ZoomButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [local.zoomButton, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={24} tint={color.cobalt} />
    </Pressable>
  );
}

const local = StyleSheet.create({
  frame: { height: 420, borderRadius: radius.card, overflow: 'hidden', backgroundColor: color.track },
  map: { flex: 1 },
  pin: { width: 48, height: 48, alignItems: 'center', justifyContent: 'flex-end' },
  van: { width: 124, height: 58, alignItems: 'center', justifyContent: 'flex-end' },
  replay: { position: 'absolute', left: space.s, top: space.s },
  zoom: { position: 'absolute', right: space.s, top: space.s, gap: space.s },
  zoomButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color.card },
  credit: { position: 'absolute', left: 0, bottom: 0, right: 48, paddingHorizontal: space.s, paddingVertical: 2, fontSize: 12, lineHeight: 16, color: color.ink, backgroundColor: 'rgba(255, 255, 255, 0.85)' },
  failed: { position: 'absolute', left: space.m, right: 72, top: space.m, padding: space.m, borderRadius: radius.row, backgroundColor: color.card },
});
