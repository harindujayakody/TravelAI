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
};

export const places: Place[] = catalogue.map((p) => ({ ...p, photo: photos[p.id] }));

export const placeById = Object.fromEntries(places.map((p) => [p.id, p]));

export const withPhoto = places.filter((p) => p.photo);
export const coverPhoto = (id: string) => (placeById[id]?.photo ?? placeById.mirissa.photo)!;
