import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CareMode } from '@/domain/types';
import { colors, font, radius, spacing } from '@/theme/tokens';

interface ModeSwitcherProps {
  mode: CareMode;
  onChange: (mode: CareMode) => void;
}

export function ModeSwitcher({ mode, onChange }: ModeSwitcherProps) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {(['recipient', 'caregiver'] as const).map((item) => {
        const selected = mode === item;
        return (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`Switch to ${item === 'recipient' ? 'care recipient' : 'caregiver'} mode`}
            onPress={() => onChange(item)}
            style={[styles.tab, selected && styles.selectedTab]}
          >
            <Text style={[styles.tabText, selected && styles.selectedText]}>
              {item === 'recipient' ? 'Care recipient' : 'Caregiver'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.xs
  },
  tab: {
    alignItems: 'center',
    borderRadius: radius.pill,
    flex: 1,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md
  },
  selectedTab: {
    backgroundColor: colors.primary
  },
  tabText: {
    color: colors.primaryDark,
    fontSize: font.body,
    fontWeight: '800'
  },
  selectedText: {
    color: '#FFFFFF'
  }
});
