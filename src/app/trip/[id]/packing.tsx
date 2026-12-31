import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Items } from '@/trip-extras';

export default function ItemsPage() {
  return <Screen phoneOnly tone="sun" buddy="bag" title={t.home.packing} subtitle={useTrip().trip.name}><Items /></Screen>;
}
