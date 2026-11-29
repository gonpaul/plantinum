import { StyleSheet, Text, View } from 'react-native';

import { Font, Palette, Radius } from '@/constants/palette';
import { SENSOR_META, type SensorId } from '@/data/kit';

import { Sparkline } from './sparkline';

type Props = {
  id: SensorId;
  value: string;
  history: number[];
  fullWidth?: boolean;
  subtitleOverride?: string;
};

export function SensorCard({ id, value, history, fullWidth, subtitleOverride }: Props) {
  const meta = SENSOR_META[id];
  return (
    <View style={[styles.card, fullWidth && styles.full]}>
      <Text style={[styles.label, { color: meta.color }]} numberOfLines={1}>
        {meta.label}
      </Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        <Text style={[styles.unit, { color: meta.color }]}>{meta.unit}</Text>
      </View>
      <Sparkline data={history} color={meta.color} height={fullWidth ? 40 : 28} />
      <Text style={[styles.sub, { color: meta.color }]} numberOfLines={1}>
        {subtitleOverride ?? meta.target}
      </Text>
      <Text style={styles.part}>{meta.part}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 14,
    gap: 8,
  },
  full: { flexBasis: '100%' },
  label: { fontSize: 13, fontFamily: Font.medium },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  value: { color: Palette.text, fontSize: 30, fontFamily: Font.regular, letterSpacing: -0.5 },
  unit: { fontSize: 14, fontFamily: Font.medium },
  sub: { fontSize: 11, fontFamily: Font.regular },
  part: { color: Palette.textDim, fontSize: 10, fontFamily: Font.medium, letterSpacing: 0.5, textTransform: 'uppercase' },
});
