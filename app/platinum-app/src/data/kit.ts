// Base kit definition (MVP). Values come from the product spec.
export const KIT = {
  name: 'Base kit',
  code: 'BASE / 01',
  seats: 32,
  seatVolumeCm3: 10,
  sensorCount: 5,
} as const;

export type Recipe = {
  id: string;
  name: string;
  blurb: string;
  airTempC: [number, number];
  soilMoisturePct: number;
  recommended?: boolean;
};

export const RECIPES: Recipe[] = [
  {
    id: 'basil',
    name: 'Sweet basil',
    blurb: 'The kitchen-window classic',
    airTempC: [22, 25],
    soilMoisturePct: 70,
    recommended: true,
  },
  {
    id: 'lettuce',
    name: 'Butterhead lettuce',
    blurb: 'A fresh start for first-time growers',
    airTempC: [18, 22],
    soilMoisturePct: 65,
  },
  {
    id: 'tomato',
    name: 'Cherry tomato',
    blurb: 'Small seeds. Big potential.',
    airTempC: [23, 26],
    soilMoisturePct: 75,
  },
];

export const SENSOR_IDS = ['light', 'soilTemp', 'airTemp', 'soilMoisture', 'waterLevel'] as const;
export type SensorId = (typeof SENSOR_IDS)[number];

export const SENSOR_META: Record<
  SensorId,
  { label: string; part: string; unit: string; target?: string; color: string }
> = {
  soilMoisture: { label: 'Soil moisture', part: 'SEN0308', unit: '%', target: 'Target 60–80%', color: '#3DD6A6' },
  airTemp: { label: 'Air temperature', part: 'SHT31 / DHT22', unit: '°C', target: 'Comfortable', color: '#A99BFF' },
  soilTemp: { label: 'Soil temperature', part: 'DS18B20', unit: '°C', target: 'Target 20–25°C', color: '#E8B05C' },
  light: { label: 'Light level', part: 'BH1750', unit: 'lx', target: 'Preset-driven light', color: '#E6D27A' },
  waterLevel: { label: 'Water level', part: 'SEN0308', unit: '%', target: 'Reservoir is healthy', color: '#6CC4EE' },
};

export const AUTOPILOT = [
  { id: 'led', label: 'LED strip', state: 'On · 60%', active: true },
  { id: 'heat', label: 'Heating mat', state: 'Off · soil on target', active: false },
  { id: 'pump', label: 'Water pump', state: 'Off · moisture on target', active: false },
  { id: 'vent', label: 'Window solenoid (ventilation)', state: 'Closed', active: false },
] as const;
