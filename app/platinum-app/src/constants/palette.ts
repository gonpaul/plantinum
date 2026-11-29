// Plantinum design palette (dark, phone-first). Values taken from the Framer designs.
export const Palette = {
  bg: '#07100F',
  bgTop: '#0B1A18',
  surface: '#0F1C1E',
  surfaceAlt: '#121F24',
  border: '#1E3034',
  borderStrong: '#2A4046',
  text: '#F1F6F4',
  textMuted: '#8CA0A0',
  textDim: '#5D7271',
  accent: '#3DD6A6',
  accentSoft: '#15392F',
  accentText: '#0A1F1A',
  lavender: '#A99BFF',
  amber: '#E8B05C',
  sky: '#6CC4EE',
  red: '#F07C7C',
  lamp: '#C9B8FF',
  soilDark: '#1A2A2B',
  soilLight: '#2B3F40',
  leaf: '#4CD19A',
  stem: '#7FE0B8',
  sensorLight: '#E6D27A',
} as const;

export const Radius = { card: 18, pill: 999, button: 16 } as const;

// Inter weights loaded in the root layout (see src/app/_layout.tsx).
export const Font = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;
