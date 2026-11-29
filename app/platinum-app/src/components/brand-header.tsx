import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Font, Palette } from '@/constants/palette';

// Leaf mark drawn with SVG so it stays crisp at any size.
export function LeafMark({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 20C4 11 9 4 20 4c0 11-7 16-14 16Z"
        fill={Palette.accent}
      />
      <Path d="M4 20L13 11" stroke={Palette.bg} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function BackChevron() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M15 5l-7 7 7 7" fill="none" stroke={Palette.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function BrandHeader({ right, onBack }: { right: string; onBack?: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={12} style={styles.back}>
            <BackChevron />
          </Pressable>
        )}
        <LeafMark />
        <Text style={styles.name}>plantinum</Text>
      </View>
      <Text style={styles.right}>{right}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { marginRight: 4 },
  name: { color: Palette.text, fontSize: 20, fontFamily: Font.semibold, letterSpacing: -0.3 },
  right: { color: Palette.textMuted, fontSize: 12, fontFamily: Font.medium, letterSpacing: 0.5 },
});
