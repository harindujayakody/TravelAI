import { type ReactNode, useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { ORIGIN, outline } from '@/data/outline';
import type { Entry } from '@/data/catalogue';
import { color, tones } from '@/theme';

/* Flat drawings of Sri Lanka. Everything is drawn on a 320 x 240 sheet with the ground at y = 172. */

const Sun = ({ x, y, r = 17, tint = '#FFC93C' }: { x: number; y: number; r?: number; tint?: string }) => (
  <G>
    <Circle cx={x} cy={y} r={r * 1.7} fill={tint} opacity={0.25} />
    <Circle cx={x} cy={y} r={r} fill={tint} />
  </G>
);

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF" opacity={0.92}>
    <Rect x={0} y={10} width={54} height={13} rx={6.5} />
    <Circle cx={18} cy={11} r={9} />
    <Circle cx={32} cy={8} r={12} />
  </G>
);

const Palm = ({ x, y, h = 70, lean = 14, s = 1 }: { x: number; y: number; h?: number; lean?: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Path d={`M0 0 Q ${lean * 0.1} ${-h * 0.6} ${lean} ${-h}`} stroke="#9A6237" strokeWidth={7} strokeLinecap="round" fill="none" />
    <G transform={`translate(${lean} ${-h})`}>
      {[-165, -128, -92, -52, -14, 22].map((a, i) => (
        <Path key={a} d="M0 0 C 10 -14 32 -14 42 4 C 28 -4 14 -2 0 0 Z" fill={i % 2 ? '#2F9E5B' : '#1F8049'} transform={`rotate(${a + 20})`} />
      ))}
      <Circle cx={-4} cy={4} r={4} fill="#7A4A28" />
      <Circle cx={4} cy={5} r={4} fill="#8E5A33" />
    </G>
  </G>
);

export const TreeArt = ({ x, y, s = 1, tint = '#2F9E5B' }: { x: number; y: number; s?: number; tint?: string }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x={-2.5} y={-18} width={5} height={18} rx={2} fill="#8E5A33" />
    <Circle cx={0} cy={-27} r={14} fill={tint} />
    <Circle cx={-9} cy={-19} r={9} fill={tint} />
    <Circle cx={9} cy={-19} r={9} fill={tint} />
    <Circle cx={-3} cy={-30} r={5} fill="#FFFFFF" opacity={0.18} />
  </G>
);

const TeaRows = ({ y }: { y: number }) => (
  <G fill="none" stroke="#1F8049" strokeWidth={5} strokeLinecap="round" strokeDasharray="1 8">
    <Path d={`M0 ${y} Q 80 ${y - 26} 160 ${y - 4} T 320 ${y - 10}`} />
    <Path d={`M0 ${y + 13} Q 80 ${y - 13} 160 ${y + 9} T 320 ${y + 3}`} />
    <Path d={`M0 ${y + 26} Q 80 ${y} 160 ${y + 22} T 320 ${y + 16}`} />
  </G>
);

const House = ({ x, y, w = 44, h = 30, wall = '#FFF4DC', roof = '#E8623D' }: { x: number; y: number; w?: number; h?: number; wall?: string; roof?: string }) => (
  <G transform={`translate(${x} ${y})`}>
    <Rect x={0} y={-h} width={w} height={h} fill={wall} />
    <Path d={`M-6 ${-h} L ${w * 0.22} ${-h - 17} L ${w * 0.78} ${-h - 17} L ${w + 6} ${-h} Z`} fill={roof} />
    <Path d={`M${w / 2 - 5} 0 v-13 a5 5 0 0 1 10 0 v13 Z`} fill="#7A4A28" />
    <Rect x={6} y={-h + 8} width={8} height={9} rx={2} fill="#79C8F0" />
    <Rect x={w - 14} y={-h + 8} width={8} height={9} rx={2} fill="#79C8F0" />
  </G>
);

/** Walks to the right. About 118 wide and 76 high, standing on y. */
const Elephant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Path d="M12 -48 Q 3 -40 5 -26" stroke="#7C8AA5" strokeWidth={3} strokeLinecap="round" fill="none" />
    <Rect x={32} y={-28} width={14} height={28} rx={6} fill="#7C8AA5" />
    <Rect x={62} y={-28} width={14} height={28} rx={6} fill="#7C8AA5" />
    <Ellipse cx={44} cy={-42} rx={35} ry={25} fill="#98A6C0" />
    <Rect x={17} y={-32} width={15} height={32} rx={6} fill="#98A6C0" />
    <Rect x={50} y={-32} width={15} height={32} rx={6} fill="#98A6C0" />
    <Path d="M92 -48 C 106 -42 103 -24 100 -10 q 0 7 8 5" stroke="#98A6C0" strokeWidth={10} strokeLinecap="round" fill="none" />
    <Circle cx={82} cy={-50} r={19} fill="#98A6C0" />
    <Path d="M92 -39 Q 102 -34 107 -40" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
    <Ellipse cx={70} cy={-49} rx={13} ry={17} fill="#7C8AA5" />
    <Ellipse cx={71} cy={-48} rx={8} ry={11} fill="#F3B6B0" />
    <Circle cx={88} cy={-54} r={2.6} fill={color.ink} />
  </G>
);

const Stupa = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Rect x={-54} y={-8} width={108} height={8} rx={2} fill="#E6DCC8" />
    <Rect x={-46} y={-16} width={92} height={9} rx={2} fill="#F3EBDB" />
    <Path d="M-38 -16 C -42 -62 -16 -74 0 -74 C 16 -74 42 -62 38 -16 Z" fill="#FFFFFF" />
    <Path d="M6 -73 C 24 -70 42 -58 38 -16 L 22 -16 C 26 -48 20 -66 6 -73 Z" fill="#E9EDF5" />
    <Rect x={-10} y={-86} width={20} height={13} fill="#F3EBDB" />
    <Path d="M-7 -86 L 0 -122 L 7 -86 Z" fill="#F2B632" />
    <Circle cx={0} cy={-124} r={3.4} fill="#FFC93C" />
  </G>
);

/** A viaduct from x to x + n * 26, with its road at the top. */
export function archPath(x: number, top: number, n: number) {
  let d = `M${x} ${top} h${n * 26 + 6} v64 h${-(n * 26 + 6)} Z`;
  for (let i = 0; i < n; i++) d += ` M${x + 6 + i * 26} ${top + 64} v-38 a10 10 0 0 1 20 0 v38 Z`;
  return d;
}

export const Train = ({ size = 150 }: { size?: number }) => (
  <Svg width={size} height={(size * 22) / 150} viewBox="0 0 150 22">
    {[0, 50].map((x) => (
      <G key={x}>
        <Rect x={x} y={1} width={48} height={16} rx={3} fill="#D93A2B" />
        <Rect x={x} y={9} width={48} height={3} fill="#FFD98A" />
        {[5, 16, 27, 38].map((w) => <Rect key={w} x={x + w} y={4} width={7} height={5} rx={1.5} fill="#DAEFFB" />)}
      </G>
    ))}
    <Path d="M100 1 h34 q 12 2 15 16 h-49 Z" fill="#1F5FA8" />
    <Path d="M130 4 h5 q 6 1 8 6 h-13 Z" fill="#DAEFFB" />
    <Rect x={105} y={4} width={9} height={5} rx={1.5} fill="#DAEFFB" />
    <Rect x={118} y={4} width={8} height={5} rx={1.5} fill="#DAEFFB" />
    {[8, 20, 38, 58, 72, 88, 108, 122, 138].map((x) => <Circle key={x} cx={x} cy={18} r={3.2} fill={color.ink} />)}
  </Svg>
);

export type SceneName = 'bridge' | 'tea' | 'temple' | 'rock' | 'fort' | 'beach' | 'safari' | 'surf' | 'falls';
type Drawing = { sky: [string, string]; ground: string; back: ReactNode; front: ReactNode };

const scenes: Record<SceneName, Drawing> = {
  bridge: {
    sky: ['#9BDCF7', '#E3F6FC'],
    ground: '#3FA85C',
    back: (
      <>
        <Sun x={214} y={48} />
        <Cloud x={70} y={48} />
        <Path d="M0 130 Q 60 60 120 112 T 230 92 T 320 120 V 240 H 0 Z" fill="#A5DDB0" />
        <Path d="M0 150 Q 70 104 150 138 T 320 128 V 240 H 0 Z" fill="#6CC47E" />
      </>
    ),
    front: (
      <>
        <Path d={archPath(-10, 110, 13)} fill="#D9A679" fillRule="evenodd" />
        <Rect x={-10} y={106} width={346} height={7} fill="#B98256" />
        <G transform="translate(92 87) scale(0.9)"><Train /></G>
        <TreeArt x={58} y={180} s={1.1} />
        <TreeArt x={84} y={184} s={0.8} tint="#1F8049" />
        <TreeArt x={262} y={182} s={1.2} tint="#1F8049" />
      </>
    ),
  },
  tea: {
    sky: ['#BFE8F7', '#F2FBFD'],
    ground: '#37A05A',
    back: (
      <>
        <Sun x={110} y={50} r={15} />
        <Cloud x={184} y={42} s={0.9} />
        <Path d="M20 172 L 120 62 L 176 122 L 214 84 L 310 172 Z" fill="#8FC7D9" />
        <Path d="M120 62 L 100 84 L 118 80 L 130 88 L 141 84 Z" fill="#FFFFFF" />
        <Path d="M0 150 Q 80 108 170 140 T 320 122 V 240 H 0 Z" fill="#6CC47E" />
        <TeaRows y={152} />
      </>
    ),
    front: (
      <>
        <House x={176} y={176} w={54} h={34} wall="#FFFFFF" roof="#D8452F" />
        <TreeArt x={250} y={178} s={1.1} tint="#1F8049" />
        <TreeArt x={78} y={180} s={0.9} />
        <G transform="translate(122 176)">
          <Path d="M-9 0 Q -10 -22 0 -24 Q 10 -22 9 0 Z" fill="#FF7A2F" />
          <Circle cx={0} cy={-30} r={6.5} fill="#8E5A33" />
          <Path d="M-8 -31 Q 0 -44 8 -31 Z" fill="#F6418B" />
          <Path d="M8 -20 q 12 2 9 16 h-10 Z" fill="#C98B4B" />
        </G>
      </>
    ),
  },
  temple: {
    sky: ['#FFD59A', '#FFF3DA'],
    ground: '#46A862',
    back: (
      <>
        <Sun x={206} y={62} r={20} tint="#FF9A4D" />
        <Path d="M0 142 Q 90 94 170 132 T 320 116 V 240 H 0 Z" fill="#B9D98B" />
      </>
    ),
    front: (
      <>
        <Stupa x={160} y={178} s={0.98} />
        <Palm x={74} y={180} h={62} lean={-6} s={0.95} />
        <TreeArt x={244} y={180} s={1.15} tint="#1F8049" />
        <Path d="M20 206 Q 160 192 300 206 L 300 214 Q 160 200 20 214 Z" fill="#79C8F0" />
      </>
    ),
  },
  rock: {
    sky: ['#FFC4A3', '#FFF0E2'],
    ground: '#3E9E58',
    back: (
      <>
        <Sun x={92} y={66} r={19} tint="#FFB52E" />
        <Cloud x={204} y={46} s={0.85} />
        <Path d="M0 156 Q 60 124 130 146 T 320 138 V 240 H 0 Z" fill="#93CF86" />
      </>
    ),
    front: (
      <>
        <Path d="M104 178 L 112 96 Q 114 78 132 76 L 206 72 Q 222 74 224 90 L 236 178 Z" fill="#D9824C" />
        <Path d="M176 74 L 206 72 Q 222 74 224 90 L 236 178 L 196 178 Q 204 120 176 74 Z" fill="#B9622F" />
        <Path d="M126 104 l5 58 M148 96 l3 40 M160 124 l3 40" stroke="#B9622F" strokeWidth={4} strokeLinecap="round" />
        <Path d="M112 90 Q 118 66 140 72 Q 160 58 180 68 Q 206 58 222 84 Q 200 76 168 80 Q 138 80 112 90 Z" fill="#2F9E5B" />
        <Path d="M128 178 l12 -14 h10 l10 -16 h10 l8 -14" stroke="#FFE3BF" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <TreeArt x={92} y={182} s={1.2} tint="#1F8049" />
        <TreeArt x={250} y={184} s={1.1} />
        <TreeArt x={70} y={186} s={0.8} />
      </>
    ),
  },
  fort: {
    sky: ['#8ED6F5', '#E6F7FD'],
    ground: '#4BAE66',
    back: (
      <>
        <Sun x={104} y={54} />
        <Cloud x={196} y={62} />
        <Rect x={0} y={134} width={320} height={60} fill="#3FA9DC" />
        <Path d="M30 148 h40 M96 156 h30 M230 146 h34" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      </>
    ),
    front: (
      <>
        <Path d="M50 178 v-26 h12 v7 h12 v-7 h12 v7 h12 v-7 h12 v7 h100 v-7 h12 v7 h12 v-7 h12 v7 h12 v-7 h12 v26 Z" fill="#C9A27C" />
        <Path d="M145 160 L 151 86 h26 L 183 160 Z" fill="#FFFFFF" />
        <Path d="M149 112 h30 l1.6 18 h-33.2 Z" fill="#E94F3D" />
        <Rect x={146} y={80} width={36} height={7} rx={3} fill={color.ink} />
        <Rect x={153} y={64} width={22} height={16} fill="#FFE08A" />
        <Path d="M149 65 Q 164 44 179 65 Z" fill="#E94F3D" />
        <Palm x={92} y={180} h={66} lean={-12} s={0.92} />
        <House x={204} y={180} w={44} h={26} wall="#FFE9C2" />
      </>
    ),
  },
  beach: {
    sky: ['#FFB38A', '#FFE9C9'],
    ground: '#F5D08A',
    back: (
      <>
        <Sun x={176} y={116} r={30} tint="#FF7F50" />
        <Cloud x={82} y={56} s={0.9} />
        <Rect x={0} y={128} width={320} height={60} fill="#2FA7C9" />
        <Path d="M150 138 h52 M160 147 h34 M168 156 h18" stroke="#FFD0A6" strokeWidth={4} strokeLinecap="round" />
        <Path d="M218 134 h34 l-7 9 h-21 Z" fill="#7A3E22" />
        <Path d="M233 132 V 104 L 250 130 Z" fill="#FFFFFF" />
      </>
    ),
    front: (
      <>
        <Path d="M0 172 Q 40 162 80 170 T 160 170 T 240 170 T 320 168 V 182 H 0 Z" fill="#FFFFFF" opacity={0.75} />
        <Palm x={92} y={188} h={92} lean={24} s={1} />
        <Palm x={74} y={190} h={66} lean={-12} s={0.9} />
        <Path d="M188 192 l14 -34 l14 34" stroke="#8E5A33" strokeWidth={3} strokeLinecap="round" fill="none" />
        <Path d="M172 166 Q 200 128 232 162 Q 202 150 172 166 Z" fill="#E94F6B" />
        <Path d="M190 154 Q 200 132 214 153 Q 202 149 190 154 Z" fill="#FFFFFF" />
      </>
    ),
  },
  surf: {
    sky: ['#7FD3F2', '#DDF5FB'],
    ground: '#F7D791',
    back: (
      <>
        <Sun x={222} y={54} />
        <Cloud x={76} y={44} />
        <Path d="M0 116 H 320 V 200 H 0 Z" fill="#2C9FD0" />
        <Path d="M20 176 C 60 96 150 84 186 112 C 206 130 188 148 172 138 C 196 164 250 160 320 150 V 200 H 0 Z" fill="#157FB5" />
        <Path d="M186 112 C 206 130 188 148 172 138 C 184 138 190 126 172 116 C 150 104 104 106 78 124 C 112 96 162 92 186 112 Z" fill="#FFFFFF" />
      </>
    ),
    front: (
      <>
        <G transform="rotate(10 232 150)">
          <Path d="M232 190 Q 214 140 232 92 Q 250 140 232 190 Z" fill="#FF7A2F" />
          <Path d="M232 100 V 184" stroke="#FFFFFF" strokeWidth={3} />
        </G>
        <G transform="rotate(-8 256 150)"><Path d="M256 190 Q 242 148 256 108 Q 270 148 256 190 Z" fill={color.violet} /></G>
        <Palm x={76} y={190} h={82} lean={16} s={0.95} />
      </>
    ),
  },
  safari: {
    sky: ['#FFE08A', '#FFF7DC'],
    ground: '#86BE4C',
    back: (
      <>
        <Sun x={214} y={60} r={21} tint="#FF9A3D" />
        <Path d="M0 146 Q 90 112 180 140 T 320 130 V 240 H 0 Z" fill="#CFDD7E" />
        <G transform="translate(92 158)">
          <Path d="M0 0 V -40 M0 -22 L -14 -44 M0 -26 L 15 -46" stroke="#8E5A33" strokeWidth={5} strokeLinecap="round" />
          <Ellipse cx={0} cy={-52} rx={40} ry={11} fill="#5C9E3D" />
          <Ellipse cx={8} cy={-60} rx={24} ry={8} fill="#78B84E" />
        </G>
      </>
    ),
    front: (
      <>
        <Elephant x={124} y={184} s={1.06} />
        <Path d="M66 188 q 4 -16 8 0 M74 188 q 5 -20 9 0 M252 186 q 4 -14 8 0" stroke="#5C9E3D" strokeWidth={4} strokeLinecap="round" fill="none" />
        <Path d="M20 206 Q 160 194 300 206 L 300 216 Q 160 204 20 216 Z" fill="#79C8F0" />
      </>
    ),
  },
  falls: {
    sky: ['#A9E3EE', '#EAFAF8'],
    ground: '#2E9457',
    back: (
      <>
        <Cloud x={76} y={42} />
        <Sun x={236} y={56} r={14} />
        <Path d="M0 172 V 120 Q 50 74 122 78 L 136 172 Z" fill="#5DAF78" />
        <Path d="M184 172 L 196 74 Q 270 68 320 118 V 172 Z" fill="#4A9F6B" />
        <Path d="M122 78 Q 160 66 196 74 L 184 180 H 136 Z" fill="#8A7F9C" />
        <Path d="M140 76 Q 160 70 180 75 L 176 182 H 144 Z" fill="#D8F3FC" />
        <Path d="M150 84 v70 M162 92 v80 M170 82 v56" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      </>
    ),
    front: (
      <>
        <Ellipse cx={160} cy={184} rx={66} ry={13} fill="#79C8F0" />
        <Ellipse cx={160} cy={180} rx={30} ry={6} fill="#FFFFFF" />
        <TreeArt x={86} y={182} s={1.3} tint="#1F7A46" />
        <TreeArt x={236} y={184} s={1.35} tint="#1F7A46" />
        <TreeArt x={256} y={190} s={0.9} />
      </>
    ),
  },
};

const special: Record<string, SceneName> = { ella: 'bridge', galle: 'fort', 'jaffna-fort': 'fort', sigiriya: 'rock', yapahuwa: 'rock', arugam: 'surf', weligama: 'surf', ravana: 'falls', diyaluma: 'falls', bambarakanda: 'falls', kitulgala: 'falls', sinharaja: 'falls', delft: 'beach' };
const byKind: Record<Entry['kind'], SceneName> = { nature: 'tea', beach: 'beach', wildlife: 'safari', history: 'temple', town: 'tea' };
/** The drawing that suits a place. */
export const sceneFor = (place?: Pick<Entry, 'id' | 'kind'>): SceneName => (place ? (special[place.id] ?? byKind[place.kind]) : 'beach');
/** The soft card colour that sits well behind each drawing. */
export const sceneTone: Record<SceneName, keyof typeof tones> = { bridge: 'sky', tea: 'leaf', temple: 'sun', rock: 'coral', fort: 'sky', beach: 'coral', surf: 'sky', safari: 'sun', falls: 'leaf' };

/** `round` is a little island that floats on a card. `wide` fills its box. */
export function Scene({ name, shape = 'round', width, height }: { name: SceneName; shape?: 'round' | 'wide'; width: number | `${number}%`; height: number }) {
  // Browsers and phones look these up by id, and colons break the lookup.
  const id = useId().replace(/\W/g, '');
  const { sky, ground, back, front } = scenes[name];
  const wide = shape === 'wide';
  return (
    <Svg width={width} height={height} viewBox={wide ? '30 8 260 216' : '36 6 248 218'} preserveAspectRatio={wide ? 'xMidYMid slice' : 'xMidYMid meet'} aria-hidden>
      <Defs>
        <LinearGradient id={'s' + id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={sky[0]} /><Stop offset="1" stopColor={sky[1]} /></LinearGradient>
        <ClipPath id={'c' + id}><Path d="M50 178 A 112 112 0 1 1 270 178 Z" /></ClipPath>
        <ClipPath id={'f' + id}><Path d="M0 0 H 320 V 172 H 296 V 216 H 24 V 172 H 0 Z" /></ClipPath>
      </Defs>
      {wide ? (
        <>
          <Rect x={-400} y={-300} width={1120} height={700} fill={`url(#s${id})`} />
          <G transform="translate(-320 0)"><Path d="M0 150 H 320 V 240 H 0 Z" fill={ground} opacity={0.5} /></G>
          <G transform="translate(320 0)"><Path d="M0 150 H 320 V 240 H 0 Z" fill={ground} opacity={0.5} /></G>
          {back}
          <Rect x={-400} y={172} width={1120} height={300} fill={ground} />
          {front}
        </>
      ) : (
        <>
          <G clipPath={`url(#c${id})`}><Rect width={320} height={240} fill={`url(#s${id})`} />{back}</G>
          <Rect x={42} y={170} width={236} height={20} rx={10} fill={ground} />
          <Rect x={62} y={184} width={206} height={18} rx={9} fill={ground} />
          <Rect x={96} y={197} width={120} height={14} rx={7} fill={ground} />
          <Rect x={226} y={205} width={26} height={7} rx={3.5} fill={ground} opacity={0.7} />
          <Rect x={64} y={207} width={18} height={6} rx={3} fill={ground} opacity={0.7} />
          <G clipPath={name === 'bridge' || name === 'temple' || name === 'safari' || name === 'beach' ? `url(#c2${id})` : undefined}>{front}</G>
          <Defs><ClipPath id={'c2' + id}><Path d="M48 172 A 112 112 0 1 1 272 172 Q 276 186 262 194 L 250 202 H 72 L 56 192 Q 44 184 48 172 Z" /></ClipPath></Defs>
        </>
      )}
    </Svg>
  );
}

/** Eyes, cheeks and a smile, for everything that is alive in this app. */
const Face = ({ x = 40, y, gap = 9 }: { x?: number; y: number; gap?: number }) => (
  <G>
    <Circle cx={x - gap} cy={y} r={2.7} fill={color.ink} />
    <Circle cx={x + gap} cy={y} r={2.7} fill={color.ink} />
    <Ellipse cx={x - gap - 5} cy={y + 6} rx={3.6} ry={2.4} fill="#FF6F91" opacity={0.55} />
    <Ellipse cx={x + gap + 5} cy={y + 6} rx={3.6} ry={2.4} fill="#FF6F91" opacity={0.55} />
    <Path d={`M${x - 4} ${y + 3.5} q 4 4.5 8 0`} stroke={color.ink} strokeWidth={2.2} strokeLinecap="round" fill="none" />
  </G>
);
const Limbs = ({ y = 44, w = 20, up }: { y?: number; w?: number; up?: boolean }) => (
  <G stroke={color.ink} strokeWidth={3} strokeLinecap="round" fill="none">
    <Path d="M33 64 v9 h-4 M47 64 v9 h4" />
    <Path d={`M${40 - w} ${y} q -8 3 -8 10`} />
    <Path d={up ? `M${40 + w} ${y} q 8 -3 8 -12` : `M${40 + w} ${y} q 8 3 8 10`} />
  </G>
);

export type BuddyName = 'fuel' | 'coin' | 'pin' | 'island' | 'bag' | 'bell' | 'bus' | 'heart' | 'purse' | 'people' | 'route' | 'pencil';
const buddies: Record<BuddyName, ReactNode> = {
  fuel: (
    <>
      <Limbs up />
      <Path d="M27 15 h14 v-5 h11 v7 q 9 2 9 11 v30 q 0 8 -8 8 h-27 q -8 0 -8 -8 v-34 q 0 -9 9 -9 Z" fill="#F2563D" />
      <Path d="M28 21 h9" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
      <Face y={39} />
    </>
  ),
  coin: (
    <>
      <Limbs w={24} up />
      <Circle cx={40} cy={40} r={27} fill="#F2AE1C" />
      <Circle cx={40} cy={40} r={21} fill="#FFD257" />
      <Path d="M27 30 q 4 -7 11 -8" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
      <Face y={40} />
    </>
  ),
  pin: (
    <>
      <Ellipse cx={40} cy={74} rx={13} ry={3} fill={color.ink} opacity={0.15} />
      <Path d="M40 73 C 26 56 16 47 16 32 A 24 24 0 0 1 64 32 C 64 47 54 56 40 73 Z" fill="#1B9BD8" />
      <Path d="M24 26 q 4 -9 12 -11" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />
      <G stroke={color.ink} strokeWidth={3} strokeLinecap="round" fill="none"><Path d="M17 38 q -9 1 -10 9 M63 38 q 9 -2 9 -12" /></G>
      <Face y={33} />
    </>
  ),
  island: (
    <>
      <Limbs y={46} w={23} />
      <Path d="M35 8 Q 44 14 50 26 Q 64 38 63 52 Q 60 68 40 68 Q 20 67 18 48 Q 17 36 24 26 Q 28 14 35 8 Z" fill="#42B866" />
      <Path d="M27 32 q 2 -6 6 -9" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />
      <Face y={45} />
    </>
  ),
  bag: (
    <>
      <Limbs w={22} up />
      <Path d="M31 18 v-5 q 9 -8 18 0 v5" stroke="#5B2BBF" strokeWidth={4} fill="none" />
      <Rect x={18} y={17} width={44} height={50} rx={15} fill="#8A5CF0" />
      <Rect x={25} y={48} width={30} height={15} rx={6} fill="#6C39D3" />
      <Path d="M36 52 h8" stroke="#FFC93C" strokeWidth={3} strokeLinecap="round" />
      <Face y={34} />
    </>
  ),
  bell: (
    <>
      <G stroke={color.ink} strokeWidth={3} strokeLinecap="round" fill="none"><Path d="M19 42 q -9 0 -11 -9 M61 42 q 9 0 11 -9" /></G>
      <Circle cx={40} cy={66} r={7} fill="#D9860F" />
      <Circle cx={40} cy={13} r={5} fill="#D9860F" />
      <Path d="M40 14 C 58 14 59 32 60 46 q 1 7 7 13 q 1 4 -4 4 H 17 q -5 0 -4 -4 q 6 -6 7 -13 C 21 32 22 14 40 14 Z" fill="#FFC02E" />
      <Face y={40} />
    </>
  ),
  bus: (
    <>
      <Circle cx={25} cy={67} r={6.5} fill={color.ink} />
      <Circle cx={55} cy={67} r={6.5} fill={color.ink} />
      <Rect x={12} y={13} width={56} height={53} rx={12} fill="#D93A2B" />
      <Rect x={18} y={20} width={44} height={17} rx={6} fill="#DAEFFB" />
      <Path d="M40 20 v17" stroke="#D93A2B" strokeWidth={3} />
      <Rect x={12} y={57} width={56} height={4} fill="#FFC93C" />
      <Face y={45} gap={13} />
    </>
  ),
  heart: (
    <>
      <Limbs y={42} w={25} up />
      <Path d="M40 67 C 14 50 11 38 13 28 C 17 13 34 13 40 25 C 46 13 63 13 67 28 C 69 38 66 50 40 67 Z" fill="#F2495C" />
      <Path d="M21 29 q 1 -6 7 -7" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />
      <Face y={38} />
    </>
  ),
  purse: (
    <>
      <Limbs w={26} up />
      <Rect x={26} y={9} width={30} height={22} rx={3} fill="#7FD18B" transform="rotate(8 40 20)" />
      <Rect x={13} y={19} width={54} height={47} rx={13} fill="#2F9E5B" />
      <Path d="M13 31 h54" stroke="#23733A" strokeWidth={3} />
      <Circle cx={40} cy={31} r={5} fill="#FFC93C" />
      <Face y={46} />
    </>
  ),
  people: (
    <>
      <Path d="M44 72 V 44 a 14 14 0 0 1 28 0 V 72 Z" fill="#FF8F78" />
      <Path d="M8 72 V 34 a 19 19 0 0 1 38 0 V 72 Z" fill="#8A5CF0" />
      <Face x={27} y={38} gap={7} />
      <Circle cx={55} cy={48} r={2.3} fill={color.ink} />
      <Circle cx={65} cy={48} r={2.3} fill={color.ink} />
      <Path d="M57 53 q 3 3 6 0" stroke={color.ink} strokeWidth={2} strokeLinecap="round" fill="none" />
    </>
  ),
  route: (
    <>
      <Limbs w={27} up />
      <Path d="M12 20 l18 -6 l20 7 l18 -6 v45 l-18 6 l-20 -7 l-18 6 Z" fill="#79C8F0" />
      <Path d="M30 14 l20 7 v45 l-20 -7 Z" fill="#A9DDF7" />
      <Path d="M20 27 q 10 -6 18 1 t 20 -3" stroke="#FFFFFF" strokeWidth={3.4} strokeDasharray="1 6" strokeLinecap="round" fill="none" />
      <Face y={42} />
    </>
  ),
  pencil: (
    <>
      <Limbs w={13} up />
      <Path d="M27 20 L 40 4 L 53 20 Z" fill="#FFE3BF" />
      <Path d="M35.500 10 L 40 4 L 44.500 10 Z" fill={color.ink} />
      <Rect x={27} y={20} width={26} height={40} fill="#FF7A2F" />
      <Rect x={27} y={58} width={26} height={9} rx={4} fill="#FF8FB0" />
      <Face y={37} gap={6} />
    </>
  ),
};

export const Buddy = ({ name, size = 72 }: { name: BuddyName; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>{buddies[name]}</Svg>
);

/** The guide: a small elephant dressed for a trip. */
export const Guide = ({ size = 120 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
    <Rect x={35} y={96} width={20} height={20} rx={9} fill="#8393B4" />
    <Rect x={65} y={96} width={20} height={20} rx={9} fill="#8393B4" />
    <Path d="M86 78 q 20 -6 18 -26" stroke="#A3B1CD" strokeWidth={12} strokeLinecap="round" fill="none" />
    <Path d="M34 80 q -12 6 -11 17" stroke="#A3B1CD" strokeWidth={12} strokeLinecap="round" fill="none" />
    <Ellipse cx={60} cy={86} rx={31} ry={26} fill="#A3B1CD" />
    <Ellipse cx={60} cy={92} rx={20} ry={17} fill="#C9D3E6" />
    <Path d="M40 68 q -4 18 2 34 M80 68 q 4 18 -2 34" stroke={color.violet} strokeWidth={6} strokeLinecap="round" fill="none" />
    <Ellipse cx={23} cy={48} rx={20} ry={23} fill="#A3B1CD" />
    <Ellipse cx={24} cy={49} rx={12} ry={15} fill="#F7B8BE" />
    <Ellipse cx={97} cy={48} rx={20} ry={23} fill="#A3B1CD" />
    <Ellipse cx={96} cy={49} rx={12} ry={15} fill="#F7B8BE" />
    <Ellipse cx={60} cy={48} rx={31} ry={29} fill="#B4C0D8" />
    <Circle cx={46} cy={48} r={4} fill={color.ink} />
    <Circle cx={74} cy={48} r={4} fill={color.ink} />
    <Circle cx={47.500} cy={46.500} r={1.4} fill="#FFFFFF" />
    <Circle cx={75.500} cy={46.500} r={1.4} fill="#FFFFFF" />
    <Ellipse cx={39} cy={57} rx={5} ry={3.4} fill="#FF6F91" opacity={0.5} />
    <Ellipse cx={81} cy={57} rx={5} ry={3.4} fill="#FF6F91" opacity={0.5} />
    <Path d="M60 54 C 60 70 58 80 70 80 q 6 0 6 -6" stroke="#8393B4" strokeWidth={13} strokeLinecap="round" fill="none" />
    <Path d="M60 53 C 60 70 58 80 70 80 q 6 0 6 -6" stroke="#B4C0D8" strokeWidth={10.500} strokeLinecap="round" fill="none" />
    <Path d="M50 63 q 3 4 6 3" stroke={color.ink} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <Path d="M36 26 Q 38 4 60 4 Q 82 4 84 26 Z" fill="#FFC93C" />
    <Path d="M36 20 q 24 7 48 0 l 0.500 7 q -24 6 -49 0 Z" fill={color.flame} />
    <Ellipse cx={60} cy={27} rx={35} ry={6} fill="#F2AE1C" />
  </Svg>
);

const at = (p: { lat: number; lng: number }) => ({ x: (p.lng - ORIGIN.lng) * 100, y: (ORIGIN.lat - p.lat) * 100 });

/** The whole island with a pin per place, joined by a dotted line when there are more. */
export function Island({ places, height }: { places: { lat: number; lng: number }[]; height: number }) {
  const pins = places.map(at);
  return (
    <Svg width={(height * 262) / 424} height={height} viewBox="-12 -12 262 424" aria-hidden>
      <Path d={outline} fill="#7FD18B" stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" />
      <Path d="M88 306 q 22 -34 50 -14 t 44 12 q -10 34 -46 38 t -48 -36 Z" fill="#4DB56A" opacity={0.7} />
      {pins.length > 1 ? <Path d={'M' + pins.map((p) => `${p.x} ${p.y}`).join(' L ')} stroke={color.ink} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" /> : null}
      {pins.map((p, i) => (
        <G key={i} transform={`translate(${p.x} ${p.y})`}>
          <Path d="M0 0 C -14 -18 -22 -26 -22 -38 A 22 22 0 0 1 22 -38 C 22 -26 14 -18 0 0 Z" fill={color.action} stroke="#FFFFFF" strokeWidth={4} />
          <Circle cx={0} cy={-38} r={8} fill="#FFFFFF" />
        </G>
      ))}
    </Svg>
  );
}
