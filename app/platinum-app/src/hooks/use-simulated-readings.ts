import { useEffect, useState } from 'react';

import { SENSOR_IDS, type SensorId } from '@/data/kit';

export type Reading = { value: number; history: number[] };
export type Readings = Record<SensorId, Reading>;

// Simulation-only values. No hardware is connected in MVP simulation mode.
const BASE: Record<SensorId, { center: number; spread: number; decimals: number }> = {
  soilMoisture: { center: 68, spread: 4, decimals: 0 },
  airTemp: { center: 24.5, spread: 0.6, decimals: 1 },
  soilTemp: { center: 23.8, spread: 0.4, decimals: 1 },
  light: { center: 8420, spread: 350, decimals: 0 },
  waterLevel: { center: 76, spread: 1.5, decimals: 0 },
};

const POINTS = 24;

function jitter(center: number, spread: number) {
  return center + (Math.random() * 2 - 1) * spread;
}

function initial(): Readings {
  const out = {} as Readings;
  for (const id of SENSOR_IDS) {
    const { center, spread } = BASE[id];
    const history = Array.from({ length: POINTS }, () => jitter(center, spread));
    out[id] = { value: history[history.length - 1], history };
  }
  return out;
}

export function useSimulatedReadings(intervalMs = 3000): Readings {
  const [readings, setReadings] = useState<Readings>(initial);

  useEffect(() => {
    const id = setInterval(() => {
      setReadings((prev) => {
        const next = {} as Readings;
        for (const sensor of SENSOR_IDS) {
          const { center, spread } = BASE[sensor];
          const value = jitter(center, spread);
          const history = [...prev[sensor].history.slice(1), value];
          next[sensor] = { value, history };
        }
        return next;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return readings;
}

export function formatValue(id: SensorId, value: number): string {
  const { decimals } = BASE[id];
  return value.toFixed(decimals);
}
