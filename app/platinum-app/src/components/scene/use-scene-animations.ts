import { useEffect } from 'react';
import { Easing, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

// Simulated actuator + sensor state that drives the scene. Values are 0..1 unless noted.
export type SceneState = {
  waterLevel: number; // reservoir fill, 0..1
  pumpOn: boolean;
  ledOn: boolean;
  ledIntensity: number; // 0..1
  ledColor: string; // hex
  heatingOn: boolean;
  ventOpen: boolean;
  growth: number; // 0..1 plant growth stage
};

export function useSceneAnimations(state: SceneState) {
  const water = useSharedValue(state.waterLevel);
  const heat = useSharedValue(state.heatingOn ? 1 : 0);
  const led = useSharedValue(state.ledOn ? state.ledIntensity : 0);
  const vent = useSharedValue(state.ventOpen ? 1 : 0);
  const growth = useSharedValue(state.growth);
  const ripple = useSharedValue(0);

  useEffect(() => {
    water.value = withTiming(state.waterLevel, { duration: 1200, easing: Easing.inOut(Easing.cubic) });
  }, [state.waterLevel, water]);

  useEffect(() => {
    heat.value = withTiming(state.heatingOn ? 1 : 0, { duration: 900 });
  }, [state.heatingOn, heat]);

  useEffect(() => {
    led.value = withTiming(state.ledOn ? state.ledIntensity : 0, { duration: 700 });
  }, [state.ledOn, state.ledIntensity, led]);

  useEffect(() => {
    vent.value = withTiming(state.ventOpen ? 1 : 0, { duration: 600 });
  }, [state.ventOpen, vent]);

  useEffect(() => {
    growth.value = withTiming(state.growth, { duration: 2000 });
  }, [state.growth, growth]);

  // Ripple runs continuously; only visible while the pump is on or the water is moving.
  useEffect(() => {
    ripple.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1, false);
  }, [ripple]);

  return { water, heat, led, vent, growth, ripple };
}

export type SceneValues = ReturnType<typeof useSceneAnimations>;
export type { SharedValue };
