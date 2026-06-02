import { describe, expect, it } from 'vitest';

import { classifyTranscript, normalizeTranscript } from './classifier';

describe('normalizeTranscript', () => {
  it('normalizes case, punctuation, whitespace, and curly apostrophes', () => {
    expect(normalizeTranscript('  HELP, I’ve FALLEN!!  ')).toBe("help i've fallen");
  });
});

describe('classifyTranscript', () => {
  it('classifies a wake-word water request as a normal request', () => {
    const result = classifyTranscript('help I need water');

    expect(result.kind).toBe('normal_request');
    expect(result.matchedKeywords).toContain('help');
    expect(result.matchedKeywords).toContain('water');
    expect(result.recommendedAction).toMatch(/caregiver feed/i);
  });

  it('classifies fallen as distress even with punctuation', () => {
    const result = classifyTranscript('Help, I’ve fallen!');

    expect(result.kind).toBe('distress_alert');
    expect(result.matchedKeywords).toContain('fallen');
    expect(result.confidence).toBeGreaterThan(0.9);
  });

  it('classifies critical breathing and chest pain phrases as distress', () => {
    expect(classifyTranscript("help I can't breathe").kind).toBe('distress_alert');
    expect(classifyTranscript('help I have chest pain').kind).toBe('distress_alert');
  });

  it('keeps non-critical pain as a normal request when help wake word is present', () => {
    const result = classifyTranscript('help my shoulder hurts and I have pain');

    expect(result.kind).toBe('normal_request');
    expect(result.matchedKeywords).toContain('pain');
  });

  it('classifies wellness positive responses without a wake word', () => {
    expect(classifyTranscript("I'm okay").kind).toBe('wellness_positive');
    expect(classifyTranscript('yes all good').kind).toBe('wellness_positive');
  });

  it('classifies wellness negative responses without a wake word', () => {
    expect(classifyTranscript('no, not okay').kind).toBe('wellness_negative');
    expect(classifyTranscript('I feel bad').kind).toBe('wellness_negative');
  });

  it('marks unmatched help as unclear rather than dropping it', () => {
    const result = classifyTranscript('help please');

    expect(result.kind).toBe('wellness_unclear');
    expect(result.matchedKeywords).toEqual(['help']);
  });

  it('ignores unrelated transcripts', () => {
    const result = classifyTranscript('the sun is bright today');

    expect(result.kind).toBe('ignored');
    expect(result.confidence).toBeLessThan(0.25);
  });
});
