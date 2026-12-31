import { StyleSheet } from 'react-native';

export const color = {
  teal: '#0E5A63',
  tealSoft: '#DDEDEC',
  onTeal: '#FFFFFF',
  onTealSoft: '#CFE6E5',
  orange: '#F58A3C', // main actions only, always with ink text
  sand: '#F5E7CB',
  surface: '#FFFFFF',
  ink: '#12292D',
  inkSoft: '#4A6266',
  line: '#D9E2E1',
  field: '#7C9195',
  good: '#1B7048',
  warn: '#9A4308',
  warnSoft: '#FDE9D7',
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

export const type = StyleSheet.create({
  headline: { fontSize: 26, lineHeight: 32, fontWeight: '700', color: color.ink },
  title: { fontSize: 19, lineHeight: 25, fontWeight: '700', color: color.ink },
  label: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: color.ink },
  body: { fontSize: 16, lineHeight: 23, color: color.ink },
  small: { fontSize: 14, lineHeight: 20, color: color.inkSoft },
  money: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: color.ink, fontVariant: ['tabular-nums'] },
});
