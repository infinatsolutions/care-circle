import { useCallback, useEffect } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AlertCard } from '@/components/AlertCard';
import { CareHeader } from '@/components/CareHeader';
import { ModeSwitcher } from '@/components/ModeSwitcher';
import { PermissionNotice } from '@/components/PermissionNotice';
import { RequestCard } from '@/components/RequestCard';
import { TranscriptInput } from '@/components/TranscriptInput';
import { WellnessPanel } from '@/components/WellnessPanel';
import { useCareCircleState } from '@/hooks/useCareCircleState';
import { useSpeechInput } from '@/hooks/useSpeechInput';
import { colors, font, radius, spacing } from '@/theme/tokens';

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const {
    state,
    hydrated,
    activeAlerts,
    openRequests,
    submitTranscript,
    setMode,
    setListening,
    claimRequest,
    resolveRequest,
    resolveAlert,
    startWellnessCheck,
    markWellnessMissed
  } = useCareCircleState();

  const handleTranscript = useCallback((text: string) => {
    submitTranscript(text);
  }, [submitTranscript]);

  const speech = useSpeechInput(handleTranscript);

  useEffect(() => {
    setListening(speech.listening);
  }, [setListening, speech.listening]);

  const recipient = (
    <View style={styles.sectionStack}>
      <TranscriptInput
        listening={speech.listening}
        speechMessage={speech.message}
        onStartListening={speech.startListening}
        onStopListening={speech.stopListening}
        onSubmit={handleTranscript}
      />
      <PermissionNotice support={speech.support} />
      <WellnessPanel
        intervalMinutes={state.wellnessIntervalMinutes}
        lastCheckTime={state.lastWellnessCheckTime}
        onStartCheck={startWellnessCheck}
        onMissedCheck={markWellnessMissed}
        onPositive={() => handleTranscript("I'm okay")}
        onNegative={() => handleTranscript('I feel bad')}
      />
    </View>
  );

  const caregiver = (
    <View style={[styles.dashboardGrid, isWide && styles.dashboardGridWide]}>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Requests feed</Text>
        {openRequests.length === 0 ? (
          <EmptyState title="No open requests" body="Normal care requests such as water, food, or bathroom help will appear here." />
        ) : (
          openRequests.map((request) => (
            <RequestCard key={request.id} request={request} onClaim={claimRequest} onResolve={resolveRequest} />
          ))
        )}
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Alert log</Text>
        {state.alerts.length === 0 ? (
          <EmptyState title="No alerts yet" body="Distress, missed wellness, and all-clear wellness events will be logged here." />
        ) : (
          state.alerts.map((alert) => <AlertCard key={alert.id} alert={alert} onResolve={resolveAlert} />)
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.shell, isWide && styles.shellWide]}>
          <CareHeader mode={state.activeMode} activeAlertCount={activeAlerts.length} />
          <ModeSwitcher mode={state.activeMode} onChange={setMode} />
          {!hydrated ? <Text style={styles.loading}>Loading local demo data…</Text> : null}
          {state.activeMode === 'recipient' ? recipient : caregiver}
          <View style={styles.footerNote}>
            <Text style={styles.footerTitle}>Safety note</Text>
            <Text style={styles.footerText}>
              Care Circle v1 is a local-first demo and not a medical device. Emergency-contact and 911 actions are simulations only and do not dispatch help.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1
  },
  scroll: {
    flexGrow: 1,
    padding: spacing.lg
  },
  shell: {
    alignSelf: 'center',
    gap: spacing.lg,
    maxWidth: 1120,
    width: '100%'
  },
  shellWide: {
    paddingVertical: spacing.xl
  },
  sectionStack: {
    gap: spacing.lg
  },
  dashboardGrid: {
    gap: spacing.lg
  },
  dashboardGridWide: {
    alignItems: 'flex-start',
    flexDirection: 'row'
  },
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flex: 1,
    gap: spacing.md,
    padding: spacing.xl,
    width: '100%'
  },
  panelTitle: {
    color: colors.text,
    fontSize: font.large,
    fontWeight: '900'
  },
  emptyState: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.lg
  },
  emptyTitle: {
    color: colors.text,
    fontSize: font.medium,
    fontWeight: '900'
  },
  emptyBody: {
    color: colors.muted,
    fontSize: font.body,
    lineHeight: 23,
    marginTop: spacing.xs
  },
  loading: {
    color: colors.muted,
    fontSize: font.small,
    fontWeight: '700'
  },
  footerNote: {
    backgroundColor: colors.amberBg,
    borderColor: '#FCD34D',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.lg
  },
  footerTitle: {
    color: colors.amber,
    fontSize: font.body,
    fontWeight: '900'
  },
  footerText: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 24,
    marginTop: spacing.xs
  }
});
