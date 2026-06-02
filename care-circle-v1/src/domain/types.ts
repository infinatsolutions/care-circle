export type ClassificationKind =
  | 'ignored'
  | 'normal_request'
  | 'distress_alert'
  | 'wellness_positive'
  | 'wellness_negative'
  | 'wellness_unclear';

export type CareMode = 'recipient' | 'caregiver';

export type Severity = 'all_clear' | 'normal' | 'distress' | 'wellness';

export interface ClassificationResult {
  kind: ClassificationKind;
  normalizedText: string;
  matchedKeywords: string[];
  confidence: number;
  displayText: string;
  recommendedAction: string;
}

export interface CareRequest {
  id: string;
  createdAt: string;
  text: string;
  matchedKeywords: string[];
  confidence: number;
  status: 'open' | 'claimed' | 'resolved';
  claimedBy?: string;
}

export interface CareAlert {
  id: string;
  createdAt: string;
  text: string;
  severity: Severity;
  kind: Exclude<ClassificationKind, 'ignored' | 'normal_request'> | 'wellness_missed';
  matchedKeywords: string[];
  confidence: number;
  status: 'active' | 'resolved';
  guidance: string;
}

export interface TranscriptEntry {
  id: string;
  createdAt: string;
  originalText: string;
  normalizedText: string;
  result: ClassificationResult;
}

export interface CareCircleState {
  requests: CareRequest[];
  alerts: CareAlert[];
  transcriptHistory: TranscriptEntry[];
  activeMode: CareMode;
  listening: boolean;
  wellnessIntervalMinutes: number;
  lastWellnessCheckTime?: string;
}
