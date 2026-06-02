import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { classifyTranscript } from '@/domain/classifier';
import type { CareAlert, CareCircleState, CareMode, CareRequest, ClassificationResult, TranscriptEntry } from '@/domain/types';
import { demoAlerts, demoRequests, demoTranscriptHistory } from '@/domain/demoData';
import { loadPersistedState, savePersistedState } from '@/services/persistence';
import { speak } from '@/services/speech';
import { nowIso } from '@/services/time';
import { createId } from '@/utils/ids';

const DEFAULT_WELLNESS_INTERVAL_MINUTES = 240;

const defaultState: CareCircleState = {
  requests: demoRequests,
  alerts: demoAlerts,
  transcriptHistory: demoTranscriptHistory,
  activeMode: 'recipient',
  listening: false,
  wellnessIntervalMinutes: DEFAULT_WELLNESS_INTERVAL_MINUTES
};

function guidanceFor(result: ClassificationResult): string {
  if (result.kind === 'distress_alert') {
    return 'Emergency demo: stay as still as possible if injured. A caregiver should check now. This app does not call 911.';
  }
  if (result.kind === 'wellness_negative' || result.kind === 'wellness_unclear') {
    return 'Wellness follow-up needed. A caregiver should check in using their normal contact process.';
  }
  return result.recommendedAction;
}

export function createWellnessMissedAlert(): CareAlert {
  return {
    id: createId('alert'),
    createdAt: nowIso(),
    text: 'Missed scheduled wellness check',
    severity: 'wellness',
    kind: 'wellness_missed',
    matchedKeywords: ['missed wellness check'],
    confidence: 0.72,
    status: 'active',
    guidance: 'Wellness check was missed. This is a demo alert; use normal agreed contact steps.'
  };
}

export function useCareCircleState() {
  const [state, setState] = useState<CareCircleState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const skipPersistRef = useRef(true);

  useEffect(() => {
    let mounted = true;
    loadPersistedState()
      .then((persisted) => {
        if (!mounted) return;
        if (persisted) {
          setState((current) => ({ ...current, ...persisted, listening: false }));
        }
      })
      .finally(() => {
        if (mounted) {
          skipPersistRef.current = false;
          setHydrated(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (skipPersistRef.current) return;
    void savePersistedState({ ...state, listening: false });
  }, [state]);

  const submitTranscript = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return classifyTranscript(trimmed);
    const result = classifyTranscript(trimmed);
    const timestamp = nowIso();
    const entry: TranscriptEntry = {
      id: createId('transcript'),
      createdAt: timestamp,
      originalText: trimmed,
      normalizedText: result.normalizedText,
      result
    };

    setState((current) => {
      const next: CareCircleState = {
        ...current,
        transcriptHistory: [entry, ...current.transcriptHistory].slice(0, 50)
      };

      if (result.kind === 'normal_request') {
        const request: CareRequest = {
          id: createId('request'),
          createdAt: timestamp,
          text: trimmed,
          matchedKeywords: result.matchedKeywords,
          confidence: result.confidence,
          status: 'open'
        };
        next.requests = [request, ...current.requests];
      }

      if (result.kind === 'distress_alert' || result.kind === 'wellness_negative' || result.kind === 'wellness_unclear' || result.kind === 'wellness_positive') {
        const alert: CareAlert = {
          id: createId('alert'),
          createdAt: timestamp,
          text: result.kind === 'wellness_positive' ? 'Wellness response: all clear' : trimmed,
          severity: result.kind === 'distress_alert' ? 'distress' : result.kind === 'wellness_positive' ? 'all_clear' : 'wellness',
          kind: result.kind,
          matchedKeywords: result.matchedKeywords,
          confidence: result.confidence,
          status: result.kind === 'wellness_positive' ? 'resolved' : 'active',
          guidance: guidanceFor(result)
        };
        next.alerts = [alert, ...current.alerts];
        next.lastWellnessCheckTime = timestamp;
      }

      return next;
    });

    if (result.kind === 'distress_alert') {
      void speak('Emergency demo alert detected. This app does not call emergency services. Please use your normal emergency plan.');
    }
    if (result.kind === 'wellness_negative') {
      void speak('Wellness check needs attention. A caregiver should follow up.');
    }
    if (result.kind === 'wellness_positive') {
      void speak('Thank you. Your wellness check is marked all clear.');
    }

    return result;
  }, []);

  const setMode = useCallback((activeMode: CareMode) => {
    setState((current) => ({ ...current, activeMode }));
  }, []);

  const setListening = useCallback((listening: boolean) => {
    setState((current) => ({ ...current, listening }));
  }, []);

  const claimRequest = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      requests: current.requests.map((request) =>
        request.id === id ? { ...request, status: 'claimed', claimedBy: 'Caregiver demo' } : request
      )
    }));
  }, []);

  const resolveRequest = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      requests: current.requests.map((request) => (request.id === id ? { ...request, status: 'resolved' } : request))
    }));
  }, []);

  const resolveAlert = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      alerts: current.alerts.map((alert) => (alert.id === id ? { ...alert, status: 'resolved' } : alert))
    }));
  }, []);

  const startWellnessCheck = useCallback(() => {
    const timestamp = nowIso();
    setState((current) => ({ ...current, lastWellnessCheckTime: timestamp }));
    void speak('Care Circle wellness check. Are you okay? You can say, I am okay, or type your response.');
  }, []);

  const markWellnessMissed = useCallback(() => {
    const alert = createWellnessMissedAlert();
    setState((current) => ({
      ...current,
      alerts: [alert, ...current.alerts],
      lastWellnessCheckTime: alert.createdAt
    }));
    void speak('Wellness check missed. This demo has logged an alert for the caregiver view.');
  }, []);

  const activeAlerts = useMemo(() => state.alerts.filter((alert) => alert.status === 'active'), [state.alerts]);
  const openRequests = useMemo(() => state.requests.filter((request) => request.status !== 'resolved'), [state.requests]);

  return {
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
  };
}
