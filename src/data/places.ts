import type { ImageSourcePropType } from 'react-native';
import { catalogue, type Entry } from './catalogue.ts';

export type { Kind, Region } from './catalogue.ts';
export type Place = Entry & { photo?: ImageSourcePropType };

const photos: Record<string, ImageSourcePropType> = {
  ella: require('../../assets/places/ella.jpg'),
  tea: require('../../assets/places/tea.jpg'),
  kandy: require('../../assets/places/kandy.jpg'),
  sigiriya: require('../../assets/places/sigiriya.jpg'),
  galle: require('../../assets/places/galle.jpg'),
  mirissa: require('../../assets/places/mirissa.jpg'),
  yala: require('../../assets/places/yala.jpg'),
  arugam: require('../../assets/places/arugam.jpg'),
  'adams-peak': require('../../assets/places/adams-peak.jpg'),
  horton: require('../../assets/places/horton.jpg'),
  ravana: require('../../assets/places/ravana.jpg'),
  diyaluma: require('../../assets/places/diyaluma.jpg'),
  bambarakanda: require('../../assets/places/bambarakanda.jpg'),
  knuckles: require('../../assets/places/knuckles.jpg'),
  kitulgala: require('../../assets/places/kitulgala.jpg'),
  haputale: require('../../assets/places/haputale.jpg'),
  peradeniya: require('../../assets/places/peradeniya.jpg'),
  dambulla: require('../../assets/places/dambulla.jpg'),
  polonnaruwa: require('../../assets/places/polonnaruwa.jpg'),
  anuradhapura: require('../../assets/places/anuradhapura.jpg'),
  mihintale: require('../../assets/places/mihintale.jpg'),
  yapahuwa: require('../../assets/places/yapahuwa.jpg'),
  minneriya: require('../../assets/places/minneriya.jpg'),
  sinharaja: require('../../assets/places/sinharaja.jpg'),
  unawatuna: require('../../assets/places/unawatuna.jpg'),
  weligama: require('../../assets/places/weligama.jpg'),
  tangalle: require('../../assets/places/tangalle.jpg'),
  udawalawe: require('../../assets/places/udawalawe.jpg'),
  bentota: require('../../assets/places/bentota.jpg'),
  negombo: require('../../assets/places/negombo.jpg'),
  gangaramaya: require('../../assets/places/gangaramaya.jpg'),
  wilpattu: require('../../assets/places/wilpattu.jpg'),
  'jaffna-fort': require('../../assets/places/jaffna-fort.jpg'),
  nallur: require('../../assets/places/nallur.jpg'),
  delft: require('../../assets/places/delft.jpg'),
  koneswaram: require('../../assets/places/koneswaram.jpg'),
  nilaveli: require('../../assets/places/nilaveli.jpg'),
};

export const places: Place[] = catalogue.map((p) => ({ ...p, photo: photos[p.id] }));

export const placeById = Object.fromEntries(places.map((p) => [p.id, p]));

export const withPhoto = places.filter((p) => p.photo);
export const coverPhoto = (id: string) => (placeById[id]?.photo ?? placeById.mirissa.photo)!;
