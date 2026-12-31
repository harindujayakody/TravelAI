import Constants from 'expo-constants';
import { Image, Linking, Text, View } from 'react-native';
import { photoCredits } from '@/data/credits';
import { placeById } from '@/data/places';
import { ai } from '@/lib/ai';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { s, Section } from '@/ui';

const link = (label: string, url: string) => (
  <Text accessibilityRole="link" onPress={() => Linking.openURL(url)} style={{ color: color.cobalt, textDecorationLine: 'underline' }}>{label}</Text>
);

export default function About() {
  return (
    <Screen object="plane" title={t.about.title} subtitle={t.about.version(Constants.expoConfig?.version ?? '')}>
      <Text style={type.body}>{t.about.intro}</Text>
      {cloud ? null : <Section title={t.about.privacy}><Text style={type.body}>{t.about.privacyText}</Text>{ai ? <Text style={type.body}>{t.about.aiText}</Text> : null}</Section>}
      <Section title={t.about.maps}>
        <Text style={type.body}>{link('© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright')}, {link('OpenMapTiles', 'https://www.openmaptiles.org/')}, {link('OpenFreeMap', 'https://openfreemap.org')}</Text>
      </Section>
      <Section title={t.about.art}><Text style={type.body}>{t.about.artText}</Text></Section>
      <Section title={t.about.photos}>
        <Text style={type.body}>{t.about.photosText}</Text>
        <View style={s.list}>
          {photoCredits.map((p) => (
            <View key={p.placeId} style={s.row}>
              <Image source={placeById[p.placeId].photo} resizeMethod="resize" style={{ width: 64, height: 64, borderRadius: 12 }} accessible={false} />
              <View style={s.fill}>
                <Text style={type.label}>{placeById[p.placeId].name}</Text>
                <Text style={[type.small, { lineHeight: 26 }]}>{p.by}, {link(p.licence, p.terms)}, {link(t.about.source, p.source)}</Text>
              </View>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}
