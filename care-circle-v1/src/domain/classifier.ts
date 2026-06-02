import type { ClassificationKind, ClassificationResult } from './types';

const distressPatterns: Array<{ label: string; pattern: RegExp }> = [
  { label: 'fallen', pattern: /\bfallen\b/ },
  { label: 'fall', pattern: /\bfall(?:ing)?\b/ },
  { label: "can't breathe", pattern: /\b(?:cant|can't|cannot|can not)\s+breathe\b/ },
  { label: 'chest pain', pattern: /\bchest\s+pain\b/ },
  { label: 'bleeding', pattern: /\bbleeding\b/ },
  { label: 'stroke', pattern: /\bstroke\b/ },
  { label: 'emergency', pattern: /\bemergency\b/ },
  { label: 'call 911', pattern: /\bcall\s+9\s*1\s*1\b|\bcall\s+911\b/ },
  { label: 'help me', pattern: /\bhelp\s+me\b/ }
];

const normalRequestPatterns: Array<{ label: string; pattern: RegExp }> = [
  { label: 'water', pattern: /\bwater\b/ },
  { label: 'bathroom', pattern: /\bbathroom\b|\btoilet\b|\brestroom\b/ },
  { label: 'hungry', pattern: /\bhungry\b/ },
  { label: 'food', pattern: /\bfood\b|\beat\b|\bmeal\b/ },
  { label: 'medication', pattern: /\bmedication\b|\bmedications\b/ },
  { label: 'medicine', pattern: /\bmedicine\b|\bmeds\b/ },
  { label: 'cold', pattern: /\bcold\b/ },
  { label: 'hot', pattern: /\bhot\b/ },
  { label: 'pain', pattern: /\bpain\b|\bhurts?\b|\baching\b/ }
];

const wellnessPositivePatterns: Array<{ label: string; pattern: RegExp }> = [
  { label: "i'm okay", pattern: /\b(?:im|i'm|i am)\s+ok(?:ay)?\b/ },
  { label: 'yes', pattern: /\byes\b|\byeah\b|\byep\b/ },
  { label: 'all good', pattern: /\ball\s+good\b/ },
  { label: 'fine', pattern: /\bfine\b/ }
];

const wellnessNegativePatterns: Array<{ label: string; pattern: RegExp }> = [
  { label: 'not okay', pattern: /\bnot\s+ok(?:ay)?\b/ },
  { label: 'i need help', pattern: /\b(?:i\s+)?need\s+help\b/ },
  { label: 'i feel bad', pattern: /\b(?:i\s+)?feel\s+bad\b/ },
  { label: 'no', pattern: /\bno\b|\bnope\b/ }
];

export function normalizeTranscript(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matches(text: string, patterns: Array<{ label: string; pattern: RegExp }>): string[] {
  return patterns.filter(({ pattern }) => pattern.test(text)).map(({ label }) => label);
}

function result(
  kind: ClassificationKind,
  normalizedText: string,
  matchedKeywords: string[],
  confidence: number,
  displayText: string,
  recommendedAction: string
): ClassificationResult {
  return {
    kind,
    normalizedText,
    matchedKeywords,
    confidence: Math.max(0, Math.min(1, Number(confidence.toFixed(2)))),
    displayText,
    recommendedAction
  };
}

export function classifyTranscript(input: string): ClassificationResult {
  const normalizedText = normalizeTranscript(input);

  if (!normalizedText) {
    return result('ignored', normalizedText, [], 0, 'No speech or text detected.', 'Try speaking or typing a request.');
  }

  const distressMatches = matches(normalizedText, distressPatterns);
  if (distressMatches.length > 0) {
    return result(
      'distress_alert',
      normalizedText,
      distressMatches,
      normalizedText.includes('help') ? 0.96 : 0.9,
      'Distress alert detected',
      'Show emergency-demo guidance, log a red alert, and prompt a caregiver to check immediately.'
    );
  }

  const wellnessNegativeMatches = matches(normalizedText, wellnessNegativePatterns);
  if (wellnessNegativeMatches.length > 0) {
    return result(
      'wellness_negative',
      normalizedText,
      wellnessNegativeMatches,
      0.88,
      'Wellness check needs attention',
      'Create an amber wellness alert and ask a caregiver to follow up.'
    );
  }

  const wellnessPositiveMatches = matches(normalizedText, wellnessPositivePatterns);
  if (wellnessPositiveMatches.length > 0) {
    return result(
      'wellness_positive',
      normalizedText,
      wellnessPositiveMatches,
      0.86,
      'All-clear wellness response',
      'Log an all-clear event and keep monitoring locally.'
    );
  }

  const normalMatches = matches(normalizedText, normalRequestPatterns);
  const hasWakeWord = /\bhelp\b/.test(normalizedText);
  if (hasWakeWord && normalMatches.length > 0) {
    return result(
      'normal_request',
      normalizedText,
      ['help', ...normalMatches],
      0.84,
      'Care request detected',
      'Add the request to the caregiver feed.'
    );
  }

  if (hasWakeWord) {
    return result(
      'wellness_unclear',
      normalizedText,
      ['help'],
      0.42,
      'Help heard, but request is unclear',
      'Ask a caregiver to review the transcript or request clarification.'
    );
  }

  return result(
    'ignored',
    normalizedText,
    [],
    0.18,
    'No Care Circle wake word or wellness response found',
    'Do not create a request; wait for a clearer message.'
  );
}
