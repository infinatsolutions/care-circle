import { StyleSheet, Text, View } from 'react-native';

import { colors, font, spacing } from '@/theme/tokens';

interface CareHeaderProps {
  mode: 'recipient' | 'caregiver';
  activeAlertCount: number;
}

export function CareHeader({ mode, activeAlertCount }: CareHeaderProps) {
  const isRecipient = mode === 'recipient';
  return (
    <View style={styles.container} accessibilityRole="header">
      <View>
        <Text style={styles.kicker}>Care Circle v1</Text>
        <Text style={styles.title}>{isRecipient ? 'How can we help today?' : 'Caregiver dashboard'}</Text>
        <Text style={styles.subtitle}>
          {isRecipient
            ? 'Voice-first support for everyday requests and wellness check-ins.'
            : 'Review local demo requests, alerts, and all-clear wellness events.'}
        </Text>
      </View>
      <View
        style={[styles.badge, activeAlertCount > 0 ? styles.alertBadge : styles.okBadge]}
        accessibilityLabel={`${activeAlertCount} active alerts`}
      >
        <Text style={[styles.badgeText, activeAlertCount > 0 ? styles.alertText : styles.okText]}>
          {activeAlertCount > 0 ? `${activeAlertCount} active alert${activeAlertCount === 1 ? '' : 's'}` : 'All clear'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.lg,
    padding: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 28
  },
  kicker: {
    color: colors.primaryDark,
    fontSize: font.small,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase'
  },
  title: {
    color: colors.text,
    fontSize: font.hero,
    fontWeight: '900',
    lineHeight: 40,
    marginTop: spacing.xs
  },
  subtitle: {
    color: colors.muted,
    fontSize: font.body,
    lineHeight: 24,
    marginTop: spacing.sm,
    maxWidth: 720
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm
  },
  alertBadge: {
    backgroundColor: colors.redBg
  },
  okBadge: {
    backgroundColor: colors.greenBg
  },
  badgeText: {
    fontSize: font.body,
    fontWeight: '800'
  },
  alertText: {
    color: colors.red
  },
  okText: {
    color: colors.green
  }
});
