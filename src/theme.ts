import { StyleSheet } from 'react-native';

export const color = {
  page: '#FFFFFF',
  fill: '#F4F2F9', // quiet grey-lilac for fields and tracks
  ink: '#1D1538',
  inkSoft: '#5C5575',
  line: '#E9E5F2',
  night: '#1A1333', // bottom bar and chosen chips
  onDark: '#FFFFFF',
  onDarkSoft: '#C9C1E4',
  violet: '#6C39D3', // from the logo
  action: '#CF4510', // white text on it reads at 4.6:1
  flame: '#FF7A2F', // decoration only
  good: '#23733A',
  warn: '#A8321C',
};

/** Each part of the app has its own colour. `deep` is safe for text on `bg`. */
export const tones = {
  sky: { bg: '#DAEFFB', mid: '#79C8F0', deep: '#0D5F90' },
  leaf: { bg: '#DDF4DA', mid: '#7FD18B', deep: '#23733A' },
  lilac: { bg: '#E9E1FF', mid: '#B79BF5', deep: '#5B2BBF' },
  sun: { bg: '#FFEDB3', mid: '#FFC93C', deep: '#7D5000' },
  coral: { bg: '#FFE1DA', mid: '#FF8F78', deep: '#A8321C' },
};
export type Tone = keyof typeof tones;

/** Each weight is its own family, so never add fontWeight. */
export const font = { regular: 'Nunito_600SemiBold', bold: 'Nunito_800ExtraBold', black: 'Nunito_900Black' };

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const radius = { field: 18, card: 26, sheet: 34 };
export const shadow = { boxShadow: '0 8px 24px rgba(47, 31, 99, 0.10)' };

export const type = StyleSheet.create({
  hero: { fontFamily: font.black, fontSize: 31, lineHeight: 37, letterSpacing: -0.5, color: color.ink },
  headline: { fontFamily: font.black, fontSize: 25, lineHeight: 31, letterSpacing: -0.3, color: color.ink },
  title: { fontFamily: font.black, fontSize: 20, lineHeight: 26, color: color.ink },
  label: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 23, color: color.ink },
  small: { fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: color.inkSoft },
  money: { fontFamily: font.black, fontSize: 17, lineHeight: 23, color: color.ink, fontVariant: ['tabular-nums'] },
});
