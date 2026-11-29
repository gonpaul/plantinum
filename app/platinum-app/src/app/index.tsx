import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/brand-header';
import { SeedTrayScene } from '@/components/scene/seed-tray-scene';
import type { SceneState } from '@/components/scene/use-scene-animations';
import { Font, Palette, Radius } from '@/constants/palette';
import { KIT } from '@/data/kit';

// Entry screen. Shown on first launch; later this will be gated by local storage.
// Fixed scene state for the welcome illustration: LED on, pump and heater off, vent closed.
const WELCOME_STATE: SceneState = {
  waterLevel: 0.76,
  pumpOn: false,
  ledOn: true,
  ledIntensity: 0.8,
  ledColor: '#C9B8FF',
  heatingOn: false,
  ventOpen: false,
  growth: 0.8,
};

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BrandHeader right="01 / 03" />

        <View style={styles.pill}>
          <Text style={styles.pillText}>A little space. A lot of life.</Text>
        </View>

        <Text style={styles.title}>{'Your next great grow\nstarts here.'}</Text>
        <Text style={styles.body}>
          Meet your personal growing ecosystem. Connect your kit, choose your seeds, and let good things grow.
        </Text>

        <View style={styles.hero}>
          <SeedTrayScene state={WELCOME_STATE} variant="home" />
        </View>

        <View style={styles.stats}>
          <Stat value={String(KIT.seats)} label="seed seats" />
          <Stat value={`${KIT.seatVolumeCm3} cm³`} label="per seat" />
          <Stat value={String(KIT.sensorCount)} label="sensors" />
        </View>

        <Pressable style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }]} onPress={() => router.push('/setup')}>
          <Text style={styles.primaryText}>Connect kit</Text>
        </Pressable>

        <Pressable style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.85 }]} onPress={() => router.push('/setup')}>
          <Text style={styles.secondaryText}>Explore with simulation</Text>
        </Pressable>

        <Text style={styles.footnote}>No kit yet? Try a complete grow with sample data.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  pill: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Palette.accentSoft,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  pillText: { color: Palette.accent, fontSize: 12, fontFamily: Font.medium },
  title: { color: Palette.text, fontSize: 34, lineHeight: 40, fontFamily: Font.semibold, letterSpacing: -0.8 },
  body: { color: Palette.textMuted, fontSize: 14, lineHeight: 21, fontFamily: Font.regular },
  hero: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingVertical: 8,
  },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { gap: 2 },
  statValue: { color: Palette.text, fontSize: 20, fontFamily: Font.semibold },
  statLabel: { color: Palette.textDim, fontSize: 11, fontFamily: Font.regular },
  primary: {
    backgroundColor: Palette.accent,
    borderRadius: Radius.button,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: { color: Palette.accentText, fontSize: 16, fontFamily: Font.semibold },
  secondary: {
    backgroundColor: Palette.surfaceAlt,
    borderRadius: Radius.button,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryText: { color: Palette.text, fontSize: 15, fontFamily: Font.medium },
  footnote: { color: Palette.textDim, fontSize: 12, textAlign: 'center', fontFamily: Font.regular },
});
