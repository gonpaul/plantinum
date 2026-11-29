import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Font, Palette, Radius } from '@/constants/palette';
import type { Recipe } from '@/data/kit';

export function RecipeCard({ recipe, selected, onPress }: { recipe: Recipe; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && { opacity: 0.85 }]}>
      <View style={styles.top}>
        <Text style={styles.name}>{recipe.name}</Text>
        {recipe.recommended && <Text style={styles.badge}>RECOMMENDED</Text>}
      </View>
      <Text style={styles.blurb}>{recipe.blurb}</Text>
      <Text style={styles.targets}>
        {recipe.airTempC[0]}–{recipe.airTempC[1]}°C · {recipe.soilMoisturePct}% moisture
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 16,
    gap: 6,
  },
  selected: { borderColor: Palette.accent },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { color: Palette.text, fontSize: 17, fontFamily: Font.medium },
  badge: { color: Palette.accent, fontSize: 9, letterSpacing: 1, fontFamily: Font.semibold },
  blurb: { color: Palette.textMuted, fontSize: 13, fontFamily: Font.regular },
  targets: { color: Palette.accent, fontSize: 12, fontFamily: Font.medium, marginTop: 4 },
});
