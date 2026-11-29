import { memo, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { Palette } from '@/constants/palette';

import { leafPath, makePlant } from './plants';
import { type SceneState, useSceneAnimations } from './use-scene-animations';

// Base kit cross-section, matching the Home page illustration.
// Geometry is in abstract SVG units; dimensions are approximate placeholders.
const VW = 320;
const VH = 220;
const CX = 160;
const CY = 106; // centre of the soil ellipse (moved up from 112)
const RX = 124; // soil ellipse radii
const RY = 20;
const COLS = 8;
const ROW_Y = [96, 102, 108, 113]; // plant bases follow the soil up by 6

// Curved reservoir: its top rim follows the front of the soil ellipse; the body bends down.
const RIM = 'M38 112 Q160 142 282 112';
const BOWL = 'M38 112 Q160 142 282 112 L286 136 Q160 184 34 136 Z';
// Bent heater mat hugging the bottom of the reservoir.
const MAT = 'M30 146 Q160 196 290 146';
const WATER_TOP = 156; // surface at 100% (lowered so it reads as a full tank, not overflow)
const WATER_BOTTOM = 176; // surface at 0% (below the bowl floor, so it is clipped away)

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Half-width of the soil ellipse at a given y, so plants sit on the surface.
function halfWidthAt(y: number) {
  const t = (y - CY) / RY;
  return RX * Math.sqrt(Math.max(0, 1 - t * t)) * 0.86;
}

export const SeedTrayScene = memo(function SeedTrayScene({ state }: { state: SceneState }) {
  const v = useSceneAnimations(state);

  const plants = useMemo(() => {
    const out: { key: number; plant: ReturnType<typeof makePlant> }[] = [];
    ROW_Y.forEach((y, row) => {
      const hw = halfWidthAt(y);
      for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col;
        const x = CX + (-1 + (2 * (col + 0.5)) / COLS) * hw;
        out.push({ key: i, plant: makePlant(i, COLS, x, y, 20, 1) });
      }
    });
    return out;
  }, []);

  return (
    <View style={{ width: '100%', aspectRatio: VW / VH }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VW} ${VH}`}>
        <Defs>
          <LinearGradient id="soilBed" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Palette.soilLight} />
            <Stop offset="1" stopColor={Palette.soilDark} />
          </LinearGradient>
          <LinearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#9FD8CF" stopOpacity={0.26} />
            <Stop offset="1" stopColor="#9FD8CF" stopOpacity={0.08} />
          </LinearGradient>
          <LinearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#6CC4EE" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#2A7FAE" stopOpacity={0.5} />
          </LinearGradient>
          <LinearGradient id="lightCone" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={state.ledColor} stopOpacity={0.3} />
            <Stop offset="1" stopColor={state.ledColor} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id="shadow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#000000" stopOpacity={0.45} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0} />
          </RadialGradient>
          <ClipPath id="bowlClip">
            <Path d={BOWL} />
          </ClipPath>
        </Defs>

        {/* Floor shadow */}
        <Ellipse cx={CX} cy={206} rx={130} ry={9} fill="url(#shadow)" />

        {/* Light cone from the LED bar down to the plants */}
        <LightCone led={v.led} color={state.ledColor} />

        {/* Open frame with LED bar on top */}
        <Path
          d="M34 112 L34 22 Q34 16 40 16 L280 16 Q286 16 286 22 L286 112"
          fill="none"
          stroke={Palette.borderStrong}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <LedBar led={v.led} color={state.ledColor} />
        <VentFlap open={v.vent} />

        {/* Soil bed (flat ellipse surface) */}
        <Ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="url(#soilBed)" />

        {/* Plants */}
        <Seats growth={v.growth} plants={plants} />

        {/* Bent heater mat under the reservoir; grey when off, orange when on */}
        <Path d={MAT} fill="none" stroke="#5A6A6E" strokeWidth={6} strokeLinecap="round" />
        <HeatMat heat={v.heat} />

        {/* Semi-transparent reservoir with water visible through the glass */}
        <G clipPath="url(#bowlClip)">
          <WaterLayer level={v.water} ripple={v.ripple} />
        </G>
        <Path d={BOWL} fill="url(#glass)" stroke={Palette.borderStrong} strokeWidth={1} />
        <Path d={RIM} fill="none" stroke="#9FD8CF" strokeOpacity={0.5} strokeWidth={1} />

        {/* Small leaf mark on the reservoir */}
        <Path d="M154 150 Q154 138 168 136 Q168 150 154 150 Z" fill="none" stroke="#9FD8CF" strokeOpacity={0.5} strokeWidth={1} />

        <PumpDrops on={state.pumpOn} />
      </Svg>
    </View>
  );
});

function LightCone({ led, color }: { led: SharedValue<number>; color: string }) {
  const props = useAnimatedProps(() => ({ opacity: led.value * 0.8 }));
  return (
    <AnimatedG animatedProps={props}>
      <Path d="M60 22 L260 22 L300 104 L20 104 Z" fill="url(#lightCone)" />
      <Circle cx={CX} cy={30} r={70} fill={color} opacity={0.08} />
    </AnimatedG>
  );
}

function LedBar({ led, color }: { led: SharedValue<number>; color: string }) {
  const props = useAnimatedProps(() => ({ opacity: 0.35 + led.value * 0.65 }));
  return (
    <AnimatedG animatedProps={props}>
      <Line x1={60} y1={20} x2={260} y2={20} stroke={color} strokeOpacity={0.3} strokeWidth={8} strokeLinecap="round" />
      <Line x1={60} y1={20} x2={260} y2={20} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </AnimatedG>
  );
}

function VentFlap({ open }: { open: SharedValue<number> }) {
  // Small solenoid flap on the right post.
  const props = useAnimatedProps(() => ({
    d: `M286 40 L${286 + open.value * 14} ${40 - open.value * 6} L${286 + open.value * 14} ${52 - open.value * 6} L286 52 Z`,
  }));
  return <AnimatedPath animatedProps={props} fill={Palette.borderStrong} stroke={Palette.textDim} strokeWidth={0.6} />;
}

function Seats({
  growth,
  plants,
}: {
  growth: SharedValue<number>;
  plants: { key: number; plant: ReturnType<typeof makePlant> }[];
}) {
  const props = useAnimatedProps(() => ({ opacity: 0.4 + growth.value * 0.6 }));
  return (
    <AnimatedG animatedProps={props}>
      {plants.map(({ key, plant }) => (
        <G key={key}>
          <Line
            x1={plant.x}
            y1={plant.baseY}
            x2={plant.x}
            y2={plant.baseY - plant.height}
            stroke={Palette.stem}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          {plant.leaves.map((leaf, j) => (
            <Path key={j} d={leafPath(leaf)} fill={Palette.leaf} opacity={0.9} />
          ))}
        </G>
      ))}
    </AnimatedG>
  );
}

function WaterLayer({ level, ripple }: { level: SharedValue<number>; ripple: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const y = WATER_BOTTOM - (WATER_BOTTOM - WATER_TOP) * level.value;
    const wob = Math.sin(ripple.value * Math.PI * 2) * 1.4;
    return {
      d: `M20 ${y} Q160 ${y + wob} 300 ${y} L300 200 L20 200 Z`,
    };
  });
  return <AnimatedPath animatedProps={props} fill="url(#waterFill)" stroke="#9EE2FF" strokeOpacity={0.6} strokeWidth={1} />;
}

function PumpDrops({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <G>
      <Circle cx={CX} cy={120} r={2} fill="#9EE2FF" opacity={0.8} />
      <Circle cx={CX + 6} cy={126} r={1.5} fill="#9EE2FF" opacity={0.6} />
    </G>
  );
}

function HeatMat({ heat }: { heat: SharedValue<number> }) {
  const props = useAnimatedProps(() => ({ opacity: heat.value }));
  return (
    <AnimatedG animatedProps={props}>
      <Path d={MAT} fill="none" stroke="#F2A24B" strokeWidth={6} strokeLinecap="round" />
    </AnimatedG>
  );
}
