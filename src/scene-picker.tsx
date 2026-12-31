import { ScrollView, StyleSheet, View } from 'react-native';
import { Scene, sceneFor, sceneTone } from '@/art';
import { type Place, withPhoto } from '@/data/places';
import { Touch } from '@/motion';
import { t } from '@/strings';
import { color, radius, space, tones } from '@/theme';
import { Icon } from '@/ui';

/** One picture for a trip. `extra` is a place that is not in the usual set. */
export function ScenePicker({ value, extra, onChange }: { value: string; extra?: Place; onChange: (id: string) => void }) {
  const all = extra && !withPhoto.includes(extra) ? [extra, ...withPhoto] : withPhoto;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.row} accessibilityRole="radiogroup" accessibilityLabel={t.trips.picture}>
      {all.map((p) => {
        const on = p.id === value;
        const scene = sceneFor(p);
        return (
          <Touch key={p.id} accessibilityRole="radio" accessibilityLabel={p.name} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(p.id)} style={[local.item, { backgroundColor: tones[sceneTone[scene]].bg }, on && local.on]}>
            <Scene name={scene} width={116} height={102} />
            {on ? <View style={local.tick}><Icon name="check-bold" size={16} tint={color.onDark} /></View> : null}
          </Touch>
        );
      })}
    </ScrollView>
  );
}

const local = StyleSheet.create({
  strip: { marginHorizontal: -(space.l + 2), flexGrow: 0 },
  row: { gap: space.m, paddingHorizontal: space.l + 2 },
  item: { padding: space.s, borderRadius: radius.card, borderWidth: 3, borderColor: 'transparent' },
  on: { borderColor: color.violet },
  tick: { position: 'absolute', top: 6, right: 6, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.violet },
});
