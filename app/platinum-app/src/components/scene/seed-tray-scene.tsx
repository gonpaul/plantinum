import { memo, useMemo } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  ClipPath,
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { Palette } from '@/constants/palette';

import { leafPath, makePlant } from './plants';
import { type SceneState, useSceneAnimations } from './use-scene-animations';

// Cross-section of the Base kit at a slight angle (drawn as a 2D front section with a
// top-surface ellipse to suggest depth). Dimensions are approximate placeholders:
// tray 320 x 96 mm, reservoir 320 x 40 mm, heating mat under the seed bed.
// The SVG viewBox is in abstract units; these ratios are what matter.
const VW = 320;
const VH = 220;
const COLS = 8;
const ROWS = 4;

const TRAY = { x: 30, y: 96, w: 260, h: 48 };
const LID_H = 66;
const RES = { x: 30, y: 144, w: 260, h: 44 };
const SEAT_X0 = 52;
const SEAT_DX = 29.5;
// Plant bases sit inside the soil bed (below the tray's top rim at y=96+10).
const SEAT_BASE_Y0 = 124;
const SEAT_DY = 3;

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const SeedTrayScene = memo(function SeedTrayScene({ state }: { state: SceneState }) {
  const v = useSceneAnimations(state);

  return (
    <View style={{ width: '100%', aspectRatio: VW / VH }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VW} ${VH}`}>
        <Defs>
          <LinearGradient id="lidGlass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#9FD8CF" stopOpacity={0.16} />
            <Stop offset="1" stopColor="#9FD8CF" stopOpacity={0.03} />
          </LinearGradient>
          <LinearGradient id="soilBed" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Palette.soilLight} />
            <Stop offset="1" stopColor={Palette.soilDark} />
          </LinearGradient>
          <LinearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#6CC4EE" stopOpacity={0.75} />
            <Stop offset="1" stopColor="#2A7FAE" stopOpacity={0.9} />
          </LinearGradient>
          <LinearGradient id="heatMatOff" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#5A6A6E" />
            <Stop offset="1" stopColor="#5A6A6E" />
          </LinearGradient>
          <ClipPath id="resClip">
            <Rect x={RES.x + 2} y={RES.y + 2} width={RES.w - 4} height={RES.h - 4} rx={6} />
          </ClipPath>
          <LinearGradient id="heatMatOn" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#E0703A" />
            <Stop offset="0.5" stopColor="#F2A24B" />
            <Stop offset="1" stopColor="#E0703A" />
          </LinearGradient>
          <RadialGradient id="ledGlow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={state.ledColor} stopOpacity={0.9} />
            <Stop offset="1" stopColor={state.ledColor} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="lightCone" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={state.ledColor} stopOpacity={0.35} />
            <Stop offset="1" stopColor={state.ledColor} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {/* Light cone from LED strip down onto the plants */}
        <LightCone led={v.led} color={state.ledColor} />

        {/* Lid */}
        {/* Lid sits directly on the tray rim (bottom edge = TRAY.y), no vertical gap */}
        <Rect x={TRAY.x} y={TRAY.y - LID_H} width={TRAY.w} height={LID_H} rx={10} fill="url(#lidGlass)" stroke={Palette.borderStrong} strokeWidth={1} />
        <LedStrip led={v.led} color={state.ledColor} />

        {/* Ventilation solenoid flap on the lid's right side */}
        <VentFlap open={v.vent} />

        {/* Tray body */}
        <Rect x={TRAY.x} y={TRAY.y} width={TRAY.w} height={TRAY.h} rx={8} fill="url(#soilBed)" stroke={Palette.borderStrong} strokeWidth={1} />

        {/* Seats + plants */}
        <Seats growth={v.growth} />

        {/* Reservoir chamber */}
        <Rect x={RES.x} y={RES.y} width={RES.w} height={RES.h} rx={8} fill="#0A1516" stroke={Palette.borderStrong} strokeWidth={1} />
        <WaterLayer level={v.water} ripple={v.ripple} />
        <PumpDrops on={state.pumpOn} />

        {/* Heating mat sits directly under the water reservoir */}
        <Rect x={RES.x} y={RES.y + RES.h + 2} width={RES.w} height={5} rx={2.5} fill="url(#heatMatOff)" />
        <HeatMat heat={v.heat} />
      </Svg>
    </View>
  );
});

function LightCone({ led, color }: { led: SharedValue<number>; color: string }) {
  const props = useAnimatedProps(() => ({ opacity: led.value * 0.7 }));
  return (
    <AnimatedG animatedProps={props}>
      <Path d={`M${VW / 2 - 90} 30 L${VW / 2 + 90} 30 L${VW / 2 + 130} 96 L${VW / 2 - 130} 96 Z`} fill="url(#lightCone)" />
      <Circle cx={VW / 2} cy={30} r={60} fill="url(#ledGlow)" />
    </AnimatedG>
  );
}

function LedStrip({ led, color }: { led: SharedValue<number>; color: string }) {
  const props = useAnimatedProps(() => ({ opacity: 0.35 + led.value * 0.65 }));
  return (
    <AnimatedG animatedProps={props}>
      {/* LED strip spans at least the full soil bed width */}
      <Rect x={TRAY.x} y={TRAY.y - LID_H + 8} width={TRAY.w} height={3} rx={1.5} fill={color} />
      <Line x1={TRAY.x} y1={TRAY.y - LID_H + 10} x2={TRAY.x + TRAY.w} y2={TRAY.y - LID_H + 10} stroke={color} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
    </AnimatedG>
  );
}

function VentFlap({ open }: { open: SharedValue<number> }) {
  // Hinged flap on the right side of the lid. Rotates open as the solenoid engages.
  const style = useAnimatedProps(() => ({ d: `M${TRAY.x + TRAY.w - 6} 24 L${TRAY.x + TRAY.w + 2 + open.value * 18} ${24 - open.value * 10} L${TRAY.x + TRAY.w + 2 + open.value * 18} ${34 - open.value * 10} L${TRAY.x + TRAY.w - 6} 34 Z` }));
  return <AnimatedPath animatedProps={style} fill={Palette.borderStrong} stroke={Palette.textDim} strokeWidth={0.8} />;
}

function Seats({ growth }: { growth: SharedValue<number> }) {
  const plants = useMemo(() => {
    const out = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col;
        const x = SEAT_X0 + col * SEAT_DX;
        const baseY = SEAT_BASE_Y0 + row * SEAT_DY;
        out.push({ key: i, plant: makePlant(i, COLS, x, baseY, 26, 1) });
      }
    }
    return out;
  }, []);

  const props = useAnimatedProps(() => ({ opacity: 0.4 + growth.value * 0.6 }));
  return (
    <AnimatedG animatedProps={props}>
      {plants.map(({ key, plant }) => (
        <G key={key}>
          <Line x1={plant.x} y1={plant.baseY} x2={plant.x} y2={plant.baseY - plant.height} stroke={Palette.stem} strokeWidth={1.4} strokeLinecap="round" />
          {plant.leaves.map((leaf, j) => (
            <Path key={j} d={leafPath(leaf)} fill={Palette.leaf} opacity={0.9} />
          ))}
        </G>
      ))}
    </AnimatedG>
  );
}

function WaterLayer({ level, ripple }: { level: SharedValue<number>; ripple: SharedValue<number> }) {
  const rectProps = useAnimatedProps(() => {
    const h = RES.h * level.value;
    return { y: RES.y + RES.h - h, height: h };
  });
  const surfaceProps = useAnimatedProps(() => {
    const y = RES.y + RES.h - RES.h * level.value;
    const wob = Math.sin(ripple.value * Math.PI * 2) * 1.6;
    return { d: `M${RES.x + 2} ${y} Q${RES.x + RES.w * 0.25} ${y + wob} ${RES.x + RES.w * 0.5} ${y} T${RES.x + RES.w - 2} ${y} L${RES.x + RES.w - 2} ${RES.y + RES.h - 2} L${RES.x + 2} ${RES.y + RES.h - 2} Z` };
  });
  return (
    <G clipPath="url(#resClip)">
      <AnimatedRect x={RES.x + 2} width={RES.w - 4} fill="url(#waterFill)" animatedProps={rectProps} />
      <AnimatedPath animatedProps={surfaceProps} fill="none" stroke="#9EE2FF" strokeOpacity={0.7} strokeWidth={1} />
    </G>
  );
}

function PumpDrops({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <G>
      <Circle cx={TRAY.x + TRAY.w / 2} cy={RES.y - 4} r={2} fill="#9EE2FF" opacity={0.8} />
      <Circle cx={TRAY.x + TRAY.w / 2 + 6} cy={RES.y - 10} r={1.5} fill="#9EE2FF" opacity={0.6} />
    </G>
  );
}

function HeatMat({ heat }: { heat: SharedValue<number> }) {
  const props = useAnimatedProps(() => ({ opacity: heat.value }));
  return (
    <AnimatedG animatedProps={props}>
      <Rect x={RES.x} y={RES.y + RES.h + 2} width={RES.w} height={5} rx={2.5} fill="url(#heatMatOn)" />
    </AnimatedG>
  );
}
