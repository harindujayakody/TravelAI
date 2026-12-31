import { Explore } from '@/explore';
import { useTrip } from '@/store';

export default function TripPlaces() {
  return <Explore trip={useTrip().trip} />;
}
