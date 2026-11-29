import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/brand-header';
import { SensorCard } from '@/components/sensor-card';
import { SeedTrayScene } from '@/components/scene/seed-tray-scene';
import type { SceneState } from '@/components/scene/use-scene-animations';
import { Font, Palette, Radius } from '@/constants/palette';
import { AUTOPILOT, KIT, SENSOR_IDS, type SensorId } from '@/data/kit';
import { formatValue, useSimulatedReadings } from '@/hooks/use-simulated-readings';

// Seconds since the simulation started (screen mounted). Ticks once per second.
function useElapsedSeconds() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return seconds;
}

function formatElapsed(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

type Tab = 'Main' | 'History' | 'Presets';
const TABS: Tab[] = ['Main', 'History', 'Presets'];

// Maps simulated readings to the scene. Real kit data replaces this mapping later.
function toSceneState(r: ReturnType<typeof useSimulatedReadings>): SceneState {
  const ledIntensity = Math.min(1, Math.max(0, r.light.value / 10000));
  return {
    waterLevel: Math.min(1, Math.max(0, r.waterLevel.value / 100)),
    pumpOn: r.soilMoisture.value < 60,
    ledOn: true,
    ledIntensity,
    ledColor: '#C9B8FF',
    heatingOn: r.soilTemp.value < 20,
    ventOpen: r.airTemp.value > 26,
    growth: 0.8,
  };
}

export default function MainScreen() {
  const [tab, setTab] = useState<Tab>('Main');
  const readings = useSimulatedReadings();
  const elapsed = useElapsedSeconds();
  const sceneState = toSceneState(readings);

  const grid = SENSOR_IDS.filter((id) => id !== 'waterLevel');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BrandHeader right={KIT.code} onBack={() => router.back()} />

        <View style={styles.segmented}>
          {TABS.map((t) => {
            const active = t === tab;
            return (
              <Pressable key={t} onPress={() => setTab(t)} style={[styles.segment, active && styles.segmentActive]}>
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{t}</Text>
              </Pressable>
            );
          })}
        </View>

        {tab !== 'Main' ? (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderTitle}>{tab}</Text>
            <Text style={styles.placeholderBody}>This section is coming in the next iteration.</Text>
          </View>
        ) : (
          <>
            <View style={styles.hero}>
              <SeedTrayScene state={sceneState} />
            </View>

            <View style={styles.statusPill}>
              <Text style={styles.statusText}>Running · {formatElapsed(elapsed)}</Text>
              <Text style={styles.statusTag}>SIMULATION</Text>
            </View>

            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Your environment</Text>
              <Text style={styles.sectionMeta}>Sample data</Text>
            </View>

            <View style={styles.grid}>
              {grid.map((id: SensorId) => (
                <SensorCard
                  key={id}
                  id={id}
                  value={formatValue(id, readings[id].value)}
                  history={readings[id].history}
                />
              ))}
              <SensorCard
                id="waterLevel"
                fullWidth
                value={formatValue('waterLevel', readings.waterLevel.value)}
                history={readings.waterLevel.history}
                subtitleOverride="Reservoir is healthy"
              />
            </View>

            <View style={styles.autopilot}>
              <Text style={styles.sectionTitle}>On autopilot</Text>
              {AUTOPILOT.map((a) => (
                <View key={a.id} style={styles.row}>
                  <Text style={styles.rowLabel}>{a.label}</Text>
                  <Text style={[styles.rowState, a.active && styles.rowStateActive]}>{a.state}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.footnote}>
              Simulation preview. Readings and trends are illustrative; your kit isn&apos;t connected.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Palette.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 4,
  },
  segment: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: Radius.pill },
  segmentActive: { backgroundColor: Palette.accentSoft, borderWidth: 1, borderColor: Palette.accent },
  segmentText: { color: Palette.textMuted, fontSize: 13, fontFamily: Font.medium },
  segmentTextActive: { color: Palette.accent, fontFamily: Font.semibold },
  placeholder: { paddingVertical: 60, alignItems: 'center', gap: 8 },
  placeholderTitle: { color: Palette.text, fontSize: 20, fontFamily: Font.semibold },
  placeholderBody: { color: Palette.textMuted, fontSize: 13, fontFamily: Font.regular },
  hero: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  statusPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Palette.accent,
    backgroundColor: Palette.accentSoft,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  statusText: { color: Palette.text, fontSize: 15, fontFamily: Font.medium },
  statusTag: { color: Palette.accent, fontSize: 10, letterSpacing: 1, fontFamily: Font.semibold },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { color: Palette.text, fontSize: 17, fontFamily: Font.semibold },
  sectionMeta: { color: Palette.textDim, fontSize: 12, fontFamily: Font.regular },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  autopilot: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  rowLabel: { color: Palette.text, fontSize: 14, fontFamily: Font.regular, flexShrink: 1 },
  rowState: { color: Palette.textMuted, fontSize: 12, fontFamily: Font.regular, textAlign: 'right', flexShrink: 1 },
  rowStateActive: { color: Palette.accent, fontFamily: Font.medium },
  footnote: { color: Palette.textDim, fontSize: 11, textAlign: 'center', lineHeight: 16, fontFamily: Font.regular },
});
