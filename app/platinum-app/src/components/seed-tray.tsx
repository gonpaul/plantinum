import { View } from 'react-native';
import Svg, { Defs, Ellipse, G, Line, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Palette } from '@/constants/palette';

// Static SVG of the Base seed tray: lid with LED strip, tray, 32 seats in 4 rows of 8.
// No animation yet; the sprout heights are a fixed pattern so the layout is deterministic.
const VIEW_W = 320;
const VIEW_H = 190;
const COLS = 8;
const ROWS = 4;

const seats = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const x = 52 + col * 31.5;
  const baseY = 128 + row * 8;
  const h = 14 + ((i * 7) % 9) * 2; // stem height 14–30
  return { x, baseY, h, key: i };
});

export function SeedTray({ compact = false }: { compact?: boolean }) {
  return (
    <View style={{ width: '100%', aspectRatio: VIEW_W / VIEW_H }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        <Defs>
          <LinearGradient id="lidFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#9FD8CF" stopOpacity={0.12} />
            <Stop offset="1" stopColor="#9FD8CF" stopOpacity={0.02} />
          </LinearGradient>
          <LinearGradient id="soilFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Palette.soilLight} />
            <Stop offset="1" stopColor={Palette.soilDark} />
          </LinearGradient>
          <LinearGradient id="ledFill" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={Palette.lamp} stopOpacity={0.2} />
            <Stop offset="0.5" stopColor={Palette.lamp} stopOpacity={1} />
            <Stop offset="1" stopColor={Palette.lamp} stopOpacity={0.2} />
          </LinearGradient>
        </Defs>

        {/* Lid */}
        <Rect x={36} y={18} width={248} height={84} rx={10} fill="url(#lidFill)" stroke={Palette.borderStrong} strokeWidth={1} />
        {/* LED strip */}
        <Rect x={60} y={26} width={200} height={3} rx={1.5} fill="url(#ledFill)" />
        <Line x1={60} y1={28} x2={260} y2={28} stroke={Palette.lamp} strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" />
        {/* Side posts */}
        <Line x1={36} y1={18} x2={36} y2={102} stroke={Palette.borderStrong} strokeWidth={1} />
        <Line x1={284} y1={18} x2={284} y2={102} stroke={Palette.borderStrong} strokeWidth={1} />

        {/* Tray */}
        <Rect x={24} y={102} width={272} height={58} rx={12} fill="url(#soilFill)" stroke={Palette.borderStrong} strokeWidth={1} />
        <Rect x={24} y={102} width={272} height={10} rx={5} fill={Palette.soilLight} opacity={0.7} />

        {/* Seats with sprouts */}
        <G>
          {seats.map((s) => {
            const leafY = s.baseY - s.h;
            const scale = compact ? 0.85 : 1;
            return (
              <G key={s.key}>
                <Line x1={s.x} y1={s.baseY} x2={s.x} y2={leafY} stroke={Palette.stem} strokeWidth={1.6} strokeLinecap="round" />
                <Ellipse cx={s.x - 4} cy={leafY + 2} rx={4 * scale} ry={2.2 * scale} fill={Palette.leaf} transform={`rotate(-30 ${s.x - 4} ${leafY + 2})`} />
                <Ellipse cx={s.x + 4} cy={leafY + 2} rx={4 * scale} ry={2.2 * scale} fill={Palette.leaf} transform={`rotate(30 ${s.x + 4} ${leafY + 2})`} />
              </G>
            );
          })}
        </G>
      </Svg>
    </View>
  );
}
