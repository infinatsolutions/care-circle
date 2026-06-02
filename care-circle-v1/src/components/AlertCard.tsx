import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CareAlert } from '@/domain/types';
import { formatTime } from '@/services/time';
import { colors, font, radius, spacing } from '@/theme/tokens';

interface AlertCardProps {
  alert: CareAlert;
  onResolve: (id: string) => void;
}

function palette(severity: CareAlert['severity']) {
  if (severity === 'distress') return { bg: colors.redBg, fg: colors.red, border: '#FCA5A5', label: 'Distress alert' };
  if (severity === 'wellness') return { bg: colors.amberBg, fg: colors.amber, border: '#FCD34D', label: 'Wellness alert' };
  if (severity === 'all_clear') return { bg: colors.greenBg, fg: colors.green, border: '#86EFAC', label: 'All-clear' };
  return { bg: colors.blueBg, fg: colors.blue, border: '#BBD1FF', label: 'Normal' };
}

export function AlertCard({ alert, onResolve }: AlertCardProps) {
  const tone = palette(alert.severity);
  return (
    <View style={[styles.card, { backgroundColor: tone.bg, borderColor: tone.border }]} accessibilityLabel={`${tone.label}: ${alert.text}`}>
      <View style={styles.headerRow}>
        <Text style={[styles.badge, { color: tone.fg }]}>{tone.label}</Text>
        <Text style={styles.time}>{formatTime(alert.createdAt)}</Text>
      </View>
      <Text style={styles.text}>{alert.text}</Text>
      <Text style={styles.guidance}>{alert.guidance}</Text>
      {alert.severity === 'distress' ? (
        <View style={styles.demoBox} accessibilityLabel="Emergency demo actions do not call emergency services">
          <Text style={styles.demoTitle}>Demo emergency actions only</Text>
          <Text style={styles.demoText}>Buttons below simulate what production workflows might show. They do not call 911, send SMS, or dispatch help.</Text>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Demo call emergency contact" style={styles.demoButton}>
              <Text style={styles.demoButtonText}>Demo: emergency contact</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Demo call 911" style={styles.demoButtonDanger}>
              <Text style={styles.demoButtonDangerText}>Demo: 911 option</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      <Text style={styles.meta}>Matched: {alert.matchedKeywords.length ? alert.matchedKeywords.join(', ') : 'none'} · Confidence {Math.round(alert.confidence * 100)}% · Status {alert.status}</Text>
      {alert.status === 'active' ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Resolve alert" onPress={() => onResolve(alert.id)} style={[styles.resolveButton, { borderColor: tone.fg }]}>
          <Text style={[styles.resolveText, { color: tone.fg }]}>Resolve alert</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md
  },
  badge: {
    fontSize: font.small,
    fontWeight: '900',
    textTransform: 'uppercase'
  },
  time: {
    color: colors.muted,
    fontSize: font.small,
    fontWeight: '700'
  },
  text: {
    color: colors.text,
    fontSize: font.medium,
    fontWeight: '900'
  },
  guidance: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 23
  },
  meta: {
    color: colors.muted,
    fontSize: font.small,
    lineHeight: 20
  },
  demoBox: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  demoTitle: {
    color: colors.red,
    fontSize: font.body,
    fontWeight: '900'
  },
  demoText: {
    color: colors.text,
    fontSize: font.small,
    lineHeight: 20
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  demoButton: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md
  },
  demoButtonText: {
    color: colors.red,
    fontWeight: '900'
  },
  demoButtonDanger: {
    backgroundColor: colors.red,
    borderRadius: radius.md,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md
  },
  demoButtonDangerText: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  resolveButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  resolveText: {
    fontWeight: '900'
  }
});
