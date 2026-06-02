import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CareRequest } from '@/domain/types';
import { formatTime } from '@/services/time';
import { colors, font, radius, spacing } from '@/theme/tokens';

interface RequestCardProps {
  request: CareRequest;
  onClaim: (id: string) => void;
  onResolve: (id: string) => void;
}

export function RequestCard({ request, onClaim, onResolve }: RequestCardProps) {
  return (
    <View style={styles.card} accessibilityLabel={`Normal request: ${request.text}`}>
      <View style={styles.headerRow}>
        <Text style={styles.badge}>Normal request</Text>
        <Text style={styles.time}>{formatTime(request.createdAt)}</Text>
      </View>
      <Text style={styles.text}>{request.text}</Text>
      <Text style={styles.meta}>Matched: {request.matchedKeywords.join(', ')} · Confidence {Math.round(request.confidence * 100)}% · Status {request.status}</Text>
      {request.claimedBy ? <Text style={styles.meta}>Claimed by {request.claimedBy}</Text> : null}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Claim normal request"
          disabled={request.status !== 'open'}
          onPress={() => onClaim(request.id)}
          style={[styles.button, request.status !== 'open' && styles.disabledButton]}
        >
          <Text style={styles.buttonText}>{request.status === 'open' ? 'Claim' : 'Claimed'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Resolve normal request" onPress={() => onResolve(request.id)} style={styles.resolveButton}>
          <Text style={styles.resolveText}>Resolve</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.blueBg,
    borderColor: '#BBD1FF',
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
    color: colors.blue,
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
  meta: {
    color: colors.muted,
    fontSize: font.small,
    lineHeight: 20
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs
  },
  button: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  disabledButton: {
    opacity: 0.6
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  resolveButton: {
    backgroundColor: colors.surface,
    borderColor: colors.blue,
    borderRadius: radius.md,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  resolveText: {
    color: colors.blue,
    fontWeight: '900'
  }
});
