import { Fuel } from '@/fuel';
import { useTrip } from '@/store';

export default function TripFuel() {
  return <Fuel trip={useTrip().trip} />;
}
