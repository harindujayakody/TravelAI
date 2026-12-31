import { Image, type ImageSourcePropType } from 'react-native';
import type { Place } from '@/data/places';

const pictures = {
  ella: require('../assets/objects/ella.webp'),
  sigiriya: require('../assets/objects/sigiriya.webp'),
  galle: require('../assets/objects/galle.webp'),
  suitcase: require('../assets/objects/suitcase.webp'),
  calendar: require('../assets/objects/calendar.webp'),
  binoculars: require('../assets/objects/binoculars.webp'),
  pin: require('../assets/objects/pin.webp'),
  map: require('../assets/objects/map.webp'),
  plane: require('../assets/objects/plane.webp'),
  van: require('../assets/objects/van.webp'),
  notepad: require('../assets/objects/notepad.webp'),
  people: require('../assets/objects/people.webp'),
  wallet: require('../assets/objects/wallet.webp'),
  pig: require('../assets/objects/pig.webp'),
  coins: require('../assets/objects/coins.webp'),
  calculator: require('../assets/objects/calculator.webp'),
  tuktuk: require('../assets/objects/tuktuk.webp'),
  pump: require('../assets/objects/pump.webp'),
  backpack: require('../assets/objects/backpack.webp'),
  clipboard: require('../assets/objects/clipboard.webp'),
  megaphone: require('../assets/objects/megaphone.webp'),
  kit: require('../assets/objects/kit.webp'),
  paperplane: require('../assets/objects/paperplane.webp'),
  gear: require('../assets/objects/gear.webp'),
  dagoba: require('../assets/objects/dagoba.webp'),
  waterfall: require('../assets/objects/waterfall.webp'),
  elephant: require('../assets/objects/elephant.webp'),
  town: require('../assets/objects/town.webp'),
} satisfies Record<string, ImageSourcePropType>;
export type ObjectName = keyof typeof pictures;

/** A small 3D object. It only decorates, so the words beside it carry the meaning. */
export const Thing = ({ name, size, height = size }: { name: ObjectName; size: number; height?: number }) => (
  <Image source={pictures[name]} resizeMode="contain" accessible={false} style={{ width: size, height }} />
);

const byKind: Record<Place['kind'], ObjectName> = { nature: 'waterfall', beach: 'pin', wildlife: 'elephant', history: 'map', town: 'town' };
/** The dagoba is Buddhist, so it never stands for the forts or the Hindu temples. */
const buddhist = ['kandy', 'dambulla', 'polonnaruwa', 'anuradhapura', 'mihintale', 'gangaramaya'];
/** Three places have a scene of their own. The rest get an object for their kind, never another place's scene. */
export function objectFor(place?: Place): ObjectName {
  if (!place) return 'suitcase';
  if (place.id === 'ella' || place.id === 'sigiriya' || place.id === 'galle') return place.id;
  return buddhist.includes(place.id) ? 'dagoba' : byKind[place.kind];
}

/** An object that fits the box and stands on its bottom edge, whatever its shape. */
export function Standing({ name, width, height }: { name: ObjectName; width: number; height: number }) {
  // The web gives the size with the picture. Phones look it up.
  const size = (Image.resolveAssetSource?.(pictures[name]) ?? pictures[name]) as { width: number; height: number };
  const scale = Math.min(width / size.width, height / size.height);
  return <Image source={pictures[name]} accessible={false} style={{ width: size.width * scale, height: size.height * scale }} />;
}
