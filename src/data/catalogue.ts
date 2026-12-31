/** The places, without photos. The AI server reads this file too, so keep app-only things out of it. */
export type Region = 'hills' | 'culture' | 'south' | 'west' | 'east' | 'north';
export type Kind = 'nature' | 'beach' | 'wildlife' | 'history' | 'town';

export type Entry = {
  id: string;
  name: string;
  area: string;
  region: Region;
  kind: Kind;
  about: string;
  best?: string;
  /** Made-up sample ranges in LKR a night. Real ones need checking first. */
  room?: [number, number];
  lat: number;
  lng: number;
};

export const catalogue: Entry[] = [
  { id: 'ella', name: 'Nine Arches Bridge', area: 'Ella', region: 'hills', kind: 'history', about: 'Stone railway bridge among tea fields. Go when a train is due.', best: 'Jan to Apr', room: [7000, 18000], lat: 6.8768, lng: 81.0608 },
  { id: 'tea', name: 'Nuwara Eliya tea country', area: 'Nuwara Eliya', region: 'hills', kind: 'nature', about: 'Cool air, tea estates and factory visits. Bring a jacket.', best: 'Jan to Apr', room: [9000, 25000], lat: 6.9497, lng: 80.7891 },
  { id: 'kandy', name: 'Temple of the Tooth', area: 'Kandy', region: 'culture', kind: 'history', about: 'Sacred temple beside Kandy Lake. Cover shoulders and knees.', best: 'Dec to Apr', room: [6000, 20000], lat: 7.2936, lng: 80.6413 },
  { id: 'sigiriya', name: 'Sigiriya Rock', area: 'Sigiriya', region: 'culture', kind: 'history', about: 'Ancient rock fortress with a steep climb. Start early to avoid the heat.', best: 'Jan to Apr', room: [6500, 22000], lat: 7.957, lng: 80.7603 },
  { id: 'galle', name: 'Galle Fort', area: 'Galle', region: 'south', kind: 'history', about: 'Walled old town with a lighthouse, cafés and sea views.', best: 'Dec to Apr', room: [8000, 30000], lat: 6.0246, lng: 80.2194 },
  { id: 'mirissa', name: 'Coconut Tree Hill', area: 'Mirissa', region: 'south', kind: 'beach', about: 'Palm-covered headland near the beach, best at sunset.', best: 'Dec to Apr', room: [6000, 20000], lat: 5.944, lng: 80.469 },
  { id: 'yala', name: 'Yala National Park', area: 'Yala', region: 'south', kind: 'wildlife', about: 'Jeep safaris with leopards, elephants and birds.', best: 'Feb to Jul', room: [9000, 35000], lat: 6.2797, lng: 81.404 },
  { id: 'arugam', name: 'Arugam Bay', area: 'East coast', region: 'east', kind: 'beach', about: 'Surf town with a long beach and relaxed cafés.', best: 'May to Sep', room: [5000, 16000], lat: 6.8404, lng: 81.8368 },
  // Coordinates from Wikipedia. Parks and mountain ranges are marked at their middle.
  { id: 'adams-peak', name: "Adam's Peak", area: 'Ratnapura and Nuwara Eliya', region: 'hills', kind: 'nature', about: 'Pilgrims climb thousands of steps at night to see the sunrise from the top.', lat: 6.8094, lng: 80.4997 },
  { id: 'horton', name: 'Horton Plains National Park', area: 'Nuwara Eliya', region: 'hills', kind: 'nature', about: "High plains with a walking loop to the World's End cliff. Start early, before the mist.", lat: 6.8, lng: 80.8 },
  { id: 'ravana', name: 'Ravana Ella', area: 'Ella', region: 'hills', kind: 'nature', about: 'Wide waterfall right beside the Ella to Wellawaya road.', lat: 6.8408, lng: 81.0544 },
  { id: 'diyaluma', name: 'Diyaluma Falls', area: 'Koslanda', region: 'hills', kind: 'nature', about: "One of the country's tallest waterfalls, with pools near the top.", lat: 6.7333, lng: 81.0315 },
  { id: 'bambarakanda', name: 'Bambarakanda Falls', area: 'Kalupahana', region: 'hills', kind: 'nature', about: 'The tallest waterfall in Sri Lanka, among pine trees.', lat: 6.7733, lng: 80.8311 },
  { id: 'haputale', name: 'Haputale', area: 'Badulla District', region: 'hills', kind: 'town', about: 'Small town on a ridge, with tea estates and wide views on both sides.', lat: 6.7678, lng: 80.9586 },
  { id: 'knuckles', name: 'Knuckles Mountain Range', area: 'Matale and Kandy', region: 'hills', kind: 'nature', about: 'Misty peaks, forest walks and small villages. Hike with a local guide.', lat: 7.45, lng: 80.8 },
  { id: 'kitulgala', name: 'Kitulgala', area: 'Kegalle District', region: 'hills', kind: 'nature', about: 'White-water rafting on the Kelani River.', lat: 6.9972, lng: 80.4111 },
  { id: 'peradeniya', name: 'Royal Botanic Gardens', area: 'Peradeniya', region: 'culture', kind: 'nature', about: 'Large riverside gardens with orchids and an avenue of palms.', lat: 7.2711, lng: 80.5956 },
  { id: 'dambulla', name: 'Dambulla cave temple', area: 'Dambulla', region: 'culture', kind: 'history', about: 'Painted caves full of Buddha statues. Cover shoulders and knees.', lat: 7.8567, lng: 80.6492 },
  { id: 'polonnaruwa', name: 'Polonnaruwa', area: 'North Central Province', region: 'culture', kind: 'history', about: 'Ruined medieval capital. The sites are spread out, so many people cycle.', lat: 7.9333, lng: 81.0 },
  { id: 'anuradhapura', name: 'Anuradhapura', area: 'North Central Province', region: 'culture', kind: 'history', about: 'Ancient capital with huge stupas and the sacred Bo tree.', lat: 8.335, lng: 80.4108 },
  { id: 'mihintale', name: 'Mihintale', area: 'Near Anuradhapura', region: 'culture', kind: 'history', about: 'Hill of temples, reached by long stone stairs.', lat: 8.3506, lng: 80.5169 },
  { id: 'minneriya', name: 'Minneriya National Park', area: 'Near Habarana', region: 'culture', kind: 'wildlife', about: 'Known for large elephant herds around the reservoir in the dry season.', lat: 7.9789, lng: 80.8489 },
  { id: 'yapahuwa', name: 'Yapahuwa', area: 'Kurunegala District', region: 'culture', kind: 'history', about: 'Rock fortress with a steep, richly carved stairway.', lat: 7.8168, lng: 80.3107 },
  { id: 'sinharaja', name: 'Sinharaja Forest Reserve', area: 'Sabaragamuwa', region: 'south', kind: 'nature', about: 'Rainforest with many birds found only in Sri Lanka. Expect rain and leeches.', lat: 6.4167, lng: 80.5 },
  { id: 'unawatuna', name: 'Unawatuna', area: 'Near Galle', region: 'south', kind: 'beach', about: 'Curved bay close to Galle, with many places to eat.', lat: 6.0183, lng: 80.2525 },
  { id: 'weligama', name: 'Weligama', area: 'Matara District', region: 'south', kind: 'beach', about: 'Long sandy bay, popular for first surf lessons.', lat: 5.9739, lng: 80.4294 },
  { id: 'tangalle', name: 'Tangalle', area: 'Hambantota District', region: 'south', kind: 'beach', about: 'Quiet beaches along the south coast. Some have strong currents.', lat: 6.0167, lng: 80.7833 },
  { id: 'udawalawe', name: 'Udawalawe National Park', area: 'Near Embilipitiya', region: 'south', kind: 'wildlife', about: 'Open grassland where elephants are often seen.', lat: 6.4383, lng: 80.8883 },
  { id: 'bentota', name: 'Bentota', area: 'Galle District', region: 'west', kind: 'beach', about: 'Wide beach with a river lagoon for boat rides and water sports.', lat: 6.42, lng: 80.0 },
  { id: 'negombo', name: 'Negombo', area: 'Near the main airport', region: 'west', kind: 'beach', about: 'Fishing town with a lagoon and long beach, handy before a flight.', lat: 7.2111, lng: 79.8386 },
  { id: 'gangaramaya', name: 'Gangaramaya Temple', area: 'Colombo', region: 'west', kind: 'history', about: 'Busy Buddhist temple beside Beira Lake, with a museum.', lat: 6.9164, lng: 79.8564 },
  { id: 'wilpattu', name: 'Wilpattu National Park', area: 'North-west', region: 'north', kind: 'wildlife', about: 'Large, quiet park with natural lakes. Leopards and sloth bears live here.', lat: 8.4333, lng: 80.0 },
  { id: 'jaffna-fort', name: 'Jaffna Fort', area: 'Jaffna', region: 'north', kind: 'history', about: 'Star-shaped fort beside the lagoon.', lat: 9.6621, lng: 80.0083 },
  { id: 'nallur', name: 'Nallur Kandaswamy Temple', area: 'Jaffna', region: 'north', kind: 'history', about: 'Important Hindu temple with a long yearly festival.', lat: 9.6745, lng: 80.0293 },
  { id: 'delft', name: 'Delft Island', area: 'Off Jaffna', region: 'north', kind: 'nature', about: 'Remote island with wild ponies and coral-stone walls, reached by ferry.', lat: 9.5167, lng: 79.6833 },
  { id: 'koneswaram', name: 'Koneswaram Temple', area: 'Trincomalee', region: 'east', kind: 'history', about: 'Clifftop Hindu temple with wide sea views.', lat: 8.5825, lng: 81.2456 },
  { id: 'nilaveli', name: 'Nilaveli', area: 'North of Trincomalee', region: 'east', kind: 'beach', about: 'Long, calm beach in season, with boats to Pigeon Island.', lat: 8.6833, lng: 81.2 },
];
