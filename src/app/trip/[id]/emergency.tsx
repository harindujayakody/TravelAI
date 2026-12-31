import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Emergency } from '@/trip-extras';

export default function EmergencyPage() {
  return <Screen phoneOnly tone="leaf" buddy="heart" title={t.home.emergency} subtitle={useTrip().trip.name}><Emergency /></Screen>;
}
