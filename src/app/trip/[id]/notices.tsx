import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Notices } from '@/trip-extras';

export default function NoticesPage() {
  return <Screen phoneOnly tone="coral" buddy="bell" title={t.home.notices} subtitle={useTrip().trip.name}><Notices /></Screen>;
}
