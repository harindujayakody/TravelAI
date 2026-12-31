import { StyleSheet } from 'react-native';

export const color = {
  cobalt: '#2852E5', // headers, main buttons, links
  navy: '#0F2047', // totals, the chosen option and the bottom bar only
  page: '#EFF3FE',
  card: '#FFFFFF',
  ink: '#0F2047',
  inkSoft: '#526487',
  track: '#DCE6FF',
  onDark: '#FFFFFF',
  onDarkSoft: '#D3DDFB',
  good: '#13724F',
  warn: '#AC302D',
};

/** Each weight is its own family, so never add fontWeight. */
export const font = { regular: 'Inter_400Regular', semi: 'Inter_600SemiBold', bold: 'Inter_700Bold' };

export const space = { xs: 4, s: 8, m: 12, l: 18, xl: 24, xxl: 32 };
export const radius = { row: 17, card: 18, button: 26, sheet: 30 };

export const type = StyleSheet.create({
  hero: { fontFamily: font.bold, fontSize: 46, lineHeight: 52, letterSpacing: -1.5, color: color.onDark },
  screen: { fontFamily: font.bold, fontSize: 29, lineHeight: 35, letterSpacing: -0.7, color: color.onDark },
  title: { fontFamily: font.semi, fontSize: 19, lineHeight: 25, letterSpacing: -0.3, color: color.ink },
  label: { fontFamily: font.semi, fontSize: 16, lineHeight: 22, letterSpacing: -0.1, color: color.ink },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23, color: color.inkSoft },
  small: { fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: color.inkSoft },
  field: { fontFamily: font.semi, fontSize: 14, lineHeight: 19, color: color.inkSoft },
  value: { fontFamily: font.semi, fontSize: 14, lineHeight: 20, color: color.ink, fontVariant: ['tabular-nums'] },
  money: { fontFamily: font.bold, fontSize: 31, lineHeight: 39, letterSpacing: -0.8, color: color.onDark, fontVariant: ['tabular-nums'] },
});
