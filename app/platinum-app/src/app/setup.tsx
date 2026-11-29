import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/brand-header';
import { RecipeCard } from '@/components/recipe-card';
import { Font, Palette, Radius } from '@/constants/palette';
import { KIT, RECIPES } from '@/data/kit';

export default function SetupScreen() {
  const [selected, setSelected] = useState(RECIPES[0].id);
  const [expanded, setExpanded] = useState(false);
  const [presetName, setPresetName] = useState('');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BrandHeader right="02 / 03" onBack={() => router.back()} />

        <Text style={styles.title}>What will you grow?</Text>
        <Text style={styles.body}>Pick a starting point. We&apos;ve tuned each recipe for your Base kit.</Text>

        <View style={styles.kitBar}>
          <Text style={styles.kitLabel}>BASE KIT</Text>
          <Text style={styles.kitMeta}>
            {KIT.seats} seats · {KIT.seatVolumeCm3} cm³ each
          </Text>
        </View>

        <View style={styles.list}>
          {RECIPES.map((r) => (
            <RecipeCard key={r.id} recipe={r} selected={selected === r.id} onPress={() => setSelected(r.id)} />
          ))}
        </View>

        <Pressable
          onPress={() => setExpanded((v) => !v)}
          style={({ pressed }) => [styles.createRow, pressed && { opacity: 0.85 }]}>
          <Text style={styles.createText}>{expanded ? 'Close custom preset' : 'Create your own preset'}</Text>
          <Text style={styles.createChevron}>{expanded ? '−' : '+'}</Text>
        </Pressable>

        {expanded && (
          <View style={styles.form}>
            <Text style={styles.fieldLabel}>Preset name</Text>
            <TextInput
              value={presetName}
              onChangeText={setPresetName}
              placeholder="e.g. Winter herbs"
              placeholderTextColor={Palette.textDim}
              style={styles.input}
            />
            <Text style={styles.hint}>
              Air temperature, soil moisture and light targets can be tuned after you create the preset.
            </Text>
          </View>
        )}

        <Text style={styles.disclaimer}>
          Built for seed-starting mix. Targets are approximate starting values, not a guarantee.
        </Text>

        <Pressable style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }]} onPress={() => router.push('/main')}>
          <Text style={styles.primaryText}>Start simulation</Text>
        </Pressable>

        <Text style={styles.footnote}>Simulation mode · no hardware connection required</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  title: { color: Palette.text, fontSize: 28, fontFamily: Font.semibold, letterSpacing: -0.6 },
  body: { color: Palette.textMuted, fontSize: 14, lineHeight: 20, fontFamily: Font.regular },
  kitBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: Radius.button,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  kitLabel: { color: Palette.accent, fontSize: 11, letterSpacing: 1, fontFamily: Font.semibold },
  kitMeta: { color: Palette.textMuted, fontSize: 12, fontFamily: Font.regular },
  list: { gap: 10 },
  createRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.accent,
    borderStyle: 'dashed',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  createText: { color: Palette.accent, fontSize: 15, fontFamily: Font.medium },
  createChevron: { color: Palette.accent, fontSize: 20, fontFamily: Font.regular },
  form: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 8,
  },
  fieldLabel: { color: Palette.textMuted, fontSize: 12, fontFamily: Font.medium },
  input: {
    backgroundColor: Palette.surfaceAlt,
    borderRadius: Radius.button,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    color: Palette.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: Font.regular,
  },
  hint: { color: Palette.textDim, fontSize: 12, lineHeight: 17, fontFamily: Font.regular },
  disclaimer: { color: Palette.textDim, fontSize: 12, lineHeight: 17, textAlign: 'center', fontFamily: Font.regular },
  primary: {
    backgroundColor: Palette.accent,
    borderRadius: Radius.button,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: { color: Palette.accentText, fontSize: 16, fontFamily: Font.semibold },
  footnote: { color: Palette.textDim, fontSize: 12, textAlign: 'center', fontFamily: Font.regular },
});
