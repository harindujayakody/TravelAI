import type { ImageSourcePropType } from 'react-native';

export type Region = 'hills' | 'south' | 'east' | 'culture';

export type Place = {
  id: string;
  name: string;
  area: string;
  region: Region;
  about: string;
  best: string;
  /** Made-up sample ranges in LKR a night. */
  room: [number, number];
  lat: number;
  lng: number;
  photo: ImageSourcePropType;
};

export const places: Place[] = [
  { id: 'ella', name: 'Nine Arches Bridge', area: 'Ella', region: 'hills', about: 'Stone railway bridge among tea fields. Go when a train is due.', best: 'Jan to Apr', room: [7000, 18000], lat: 6.8768, lng: 81.0608, photo: require('../../assets/places/ella.jpg') },
  { id: 'tea', name: 'Tea country', area: 'Nuwara Eliya', region: 'hills', about: 'Cool air, tea estates and factory visits. Bring a jacket.', best: 'Jan to Apr', room: [9000, 25000], lat: 6.9497, lng: 80.7891, photo: require('../../assets/places/tea.jpg') },
  { id: 'kandy', name: 'Temple of the Tooth', area: 'Kandy', region: 'culture', about: 'Sacred temple beside Kandy Lake. Cover shoulders and knees.', best: 'Dec to Apr', room: [6000, 20000], lat: 7.2936, lng: 80.6413, photo: require('../../assets/places/kandy.jpg') },
  { id: 'sigiriya', name: 'Sigiriya Rock', area: 'Sigiriya', region: 'culture', about: 'Ancient rock fortress with a steep climb. Start early to avoid the heat.', best: 'Jan to Apr', room: [6500, 22000], lat: 7.957, lng: 80.7603, photo: require('../../assets/places/sigiriya.jpg') },
  { id: 'galle', name: 'Galle Fort', area: 'Galle', region: 'south', about: 'Walled old town with a lighthouse, cafés and sea views.', best: 'Dec to Apr', room: [8000, 30000], lat: 6.0246, lng: 80.2194, photo: require('../../assets/places/galle.jpg') },
  { id: 'mirissa', name: 'Coconut Tree Hill', area: 'Mirissa', region: 'south', about: 'Palm-covered headland near the beach, best at sunset.', best: 'Dec to Apr', room: [6000, 20000], lat: 5.944, lng: 80.469, photo: require('../../assets/places/mirissa.jpg') },
  { id: 'yala', name: 'Yala National Park', area: 'Yala', region: 'south', about: 'Jeep safaris with leopards, elephants and birds.', best: 'Feb to Jul', room: [9000, 35000], lat: 6.2797, lng: 81.404, photo: require('../../assets/places/yala.jpg') },
  { id: 'arugam', name: 'Arugam Bay', area: 'East coast', region: 'east', about: 'Surf town with a long beach and relaxed cafés.', best: 'May to Sep', room: [5000, 16000], lat: 6.8404, lng: 81.8368, photo: require('../../assets/places/arugam.jpg') },
];

export const placeById = Object.fromEntries(places.map((p) => [p.id, p]));
