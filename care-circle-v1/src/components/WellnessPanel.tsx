import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatTime, minutesSince } from '@/services/time';
import { colors, font, radius, spacing } from '@/theme/tokens';

interface WellnessPanelProps {
  intervalMinutes: number;
  lastCheckTime?: string | undefined;
  onStartCheck: () => void;
  onMissedCheck: () => void;
  onPositive: () => void;
  onNegative: () => void;
}

export function WellnessPanel({ intervalMinutes, lastCheckTime, onStartCheck, onMissedCheck, onPositive, onNegative }: WellnessPanelProps) {
  const elapsed = minutesSince(lastCheckTime);
  return (
    <View style={styles.card} accessibilityLabel="Wellness check panel">
      <Text style={styles.heading}>Wellness check</Text>
      <Text style={styles.body}>Scheduled every {intervalMinutes} minutes. Last check: {formatTime(lastCheckTime)}{elapsed !== undefined ? ` (${elapsed} min ago)` : ''}.</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Ask are you okay" onPress={onStartCheck} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Ask “Are you okay?”</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mark wellness response okay" onPress={onPositive} style={[styles.smallButton, styles.okButton]}>
          <Text style={[styles.smallText, styles.okText]}>I’m okay</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mark wellness response not okay" onPress={onNegative} style={[styles.smallButton, styles.warnButton]}>
          <Text style={[styles.smallText, styles.warnText]}>Not okay</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Simulate missed wellness check" onPress={onMissedCheck} style={[styles.smallButton, styles.missedButton]}>
          <Text style={[styles.smallText, styles.missedText]}>Simulate missed check</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.xl
  },
  heading: {
    color: colors.text,
    fontSize: font.large,
    fontWeight: '900'
  },
  body: {
    color: colors.muted,
    fontSize: font.body,
    lineHeight: 24
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: font.body,
    fontWeight: '900'
  },
  smallButton: {
    borderRadius: radius.md,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md
  },
  okButton: { backgroundColor: colors.greenBg },
  warnButton: { backgroundColor: colors.amberBg },
  missedButton: { backgroundColor: colors.redBg },
  smallText: { fontSize: font.small, fontWeight: '900' },
  okText: { color: colors.green },
  warnText: { color: colors.amber },
  missedText: { color: colors.red }
});
