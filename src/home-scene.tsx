import { type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { archPath, Train, TreeArt } from '@/art';
import type { DayPart } from '@/lib/dates';
import { useLoop } from '@/motion';

const looks: Record<DayPart, { sky: [string, string]; far: string; mid: string; near: string; sun: string; sunY: number; stone: string }> = {
  morning: { sky: ['#8FD6F7', '#FFE9C7'], far: '#B4E0C0', mid: '#6CC47E', near: '#3FA85C', sun: '#FFC93C', sunY: 118, stone: '#D9A679' },
  day: { sky: ['#6CC8F5', '#DDF4FD'], far: '#A5DDB0', mid: '#5FBF75', near: '#37A05A', sun: '#FFC93C', sunY: 84, stone: '#D9A679' },
  evening: { sky: ['#FFAE86', '#FFE5C2'], far: '#E3BFA6', mid: '#8DB873', near: '#4F9A58', sun: '#FF7A45', sunY: 140, stone: '#C98F66' },
  night: { sky: ['#1B1446', '#4B3A92'], far: '#3B3D80', mid: '#2C5470', near: '#1F5B50', sun: '#FFF1C4', sunY: 92, stone: '#8D7596' },
};
const W = 390;
const H = 372;

/** The top of the home page: the Nine Arches Bridge at this time of day, with a train crossing it. */
export function HomeScene({ part, children }: { part: DayPart; children: ReactNode }) {
  const { width } = useWindowDimensions();
  const k = width / W;
  const height = Math.min(H * k, 470);
  const look = looks[part];
  // Wide screens crop the top of the drawing, never the bridge.
  const drop = height - H * k;
  const train = useLoop(15000, false, Easing.linear);
  const cloud = useLoop(16000, true);
  const box = { position: 'absolute' as const, left: 0, top: drop, width, height: H * k };
  return (
    <View style={{ height, overflow: 'hidden', backgroundColor: look.sky[0] }}>
      <View style={box} pointerEvents="none">
        <Svg width={width} height={H * k} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <Defs><LinearGradient id="homeSky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={look.sky[0]} /><Stop offset="0.75" stopColor={look.sky[1]} /></LinearGradient></Defs>
          <Rect width={W} height={H} fill="url(#homeSky)" />
          {part === 'night' ? [[40, 96], [92, 60], [150, 112], [214, 66], [262, 132], [350, 60], [330, 150], [120, 160], [24, 150]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} fill="#FFFFFF" opacity={0.85} />) : null}
          <Circle cx={304} cy={look.sunY + 60} r={48} fill={look.sun} opacity={0.22} />
          <Circle cx={304} cy={look.sunY + 60} r={29} fill={look.sun} />
          <Path d={`M0 262 Q 60 176 128 228 T 250 206 T ${W} 236 V ${H} H 0 Z`} fill={look.far} />
          <Path d={`M0 292 Q 96 226 190 268 T ${W} 252 V ${H} H 0 Z`} fill={look.mid} />
        </Svg>
      </View>
      <Animated.View pointerEvents="none" style={[local.clouds, { top: 128 * k + drop, opacity: part === 'night' ? 0.25 : 0.95, transform: [{ translateX: cloud.interpolate({ inputRange: [0, 1], outputRange: [-18, 34] }) }] }]}>
        <Svg width={width} height={74 * k} viewBox={`0 0 ${W} 74`} aria-hidden>
          <G fill="#FFFFFF">
            <Rect x={196} y={36} width={74} height={17} rx={8.5} /><Circle cx={221} cy={38} r={13} /><Circle cx={240} cy={33} r={16} />
            <Rect x={20} y={54} width={56} height={13} rx={6.5} /><Circle cx={42} cy={54} r={11} /><Circle cx={56} cy={52} r={9} />
          </G>
        </Svg>
      </Animated.View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 247 * k + drop, transform: [{ translateX: train.interpolate({ inputRange: [0, 1], outputRange: [-170 * k, width + 30] }) }] }}>
        <Train size={150 * k} />
      </Animated.View>
      <View style={box} pointerEvents="none">
        <Svg width={width} height={H * k} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <Rect x={0} y={267} width={W} height={7} fill={look.stone} />
          <Path d={archPath(-8, 273, 16)} fill={look.stone} fillRule="evenodd" />
          <Path d={`M0 322 Q 90 298 190 318 T ${W} 306 V ${H} H 0 Z`} fill={look.near} />
          <TreeArt x={34} y={330} s={1.5} /><TreeArt x={66} y={336} s={1.05} tint="#2F9E5B" />
          <TreeArt x={352} y={326} s={1.6} /><TreeArt x={318} y={334} s={1.1} tint="#2F9E5B" />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const local = StyleSheet.create({ clouds: { position: 'absolute', left: 0 } });
