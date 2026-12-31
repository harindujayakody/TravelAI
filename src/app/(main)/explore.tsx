import { useLocalSearchParams } from 'expo-router';
import { Explore } from '@/explore';

export default function ExplorePage() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  // The key opens it again on the map when the map tile asks for that.
  return <Explore key={view} startOnMap={view === 'map'} />;
}
