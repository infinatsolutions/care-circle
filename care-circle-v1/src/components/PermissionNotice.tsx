import { StyleSheet, Text, View } from 'react-native';

import { platformLabel } from '@/utils/platform';
import { colors, font, radius, spacing } from '@/theme/tokens';

interface PermissionNoticeProps {
  support: 'available' | 'unavailable' | 'simulated-native';
}

export function PermissionNotice({ support }: PermissionNoticeProps) {
  const body = support === 'available'
    ? 'Browser speech recognition appears available. Your browser may ask for microphone permission when you tap Listen.'
    : support === 'simulated-native'
      ? 'Expo native builds use typed/simulated input in v1. No always-on background wake word is used.'
      : 'Speech recognition is unavailable in this browser. Typed input and test buttons provide the same demo flow.';

  return (
    <View style={styles.notice} accessibilityLabel="Speech and privacy notice">
      <Text style={styles.title}>{platformLabel()} voice availability</Text>
      <Text style={styles.body}>{body}</Text>
      <Text style={styles.privacy}>Audio is handled locally where supported. Demo data stays on this device.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.lg
  },
  title: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: '900'
  },
  body: {
    color: colors.muted,
    fontSize: font.body,
    lineHeight: 23,
    marginTop: spacing.xs
  },
  privacy: {
    color: colors.primaryDark,
    fontSize: font.small,
    fontWeight: '800',
    lineHeight: 20,
    marginTop: spacing.sm
  }
});
