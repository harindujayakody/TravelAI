import { Text } from 'react-native';
import { tripSummary } from '@/lib/summary';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { shareText } from '@/trip-extras';
import { Button, Card } from '@/ui';

export default function SharePage() {
  const text = tripSummary(useTrip().trip);
  return (
    <Screen object="paperplane" title={t.home.sharePlan} subtitle={t.home.sharePreview} action={<Button kind="main" label={t.home.shareTrip} onPress={() => shareText(text)} />}>
      <Card><Text selectable style={[type.body, { color: color.ink }]}>{text}</Text></Card>
      <Text style={type.small}>{t.home.shareTripNote}</Text>
    </Screen>
  );
}
