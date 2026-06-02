import assert from 'node:assert/strict';

import { classifyTranscript, normalizeTranscript } from '../src/domain/classifier.ts';

const tests = [
  ['normalizes punctuation and case', () => assert.equal(normalizeTranscript('  HELP, I’ve FALLEN!!  '), "help i've fallen")],
  ['normal request: help I need water', () => {
    const result = classifyTranscript('help I need water');
    assert.equal(result.kind, 'normal_request');
    assert.ok(result.matchedKeywords.includes('help'));
    assert.ok(result.matchedKeywords.includes('water'));
  }],
  ['distress alert: fallen', () => {
    const result = classifyTranscript('Help, I’ve fallen!');
    assert.equal(result.kind, 'distress_alert');
    assert.ok(result.matchedKeywords.includes('fallen'));
    assert.ok(result.confidence > 0.9);
  }],
  ['distress alert: critical phrases', () => {
    assert.equal(classifyTranscript("help I can't breathe").kind, 'distress_alert');
    assert.equal(classifyTranscript('help I have chest pain').kind, 'distress_alert');
  }],
  ['normal request: non-critical pain', () => {
    const result = classifyTranscript('help my shoulder hurts and I have pain');
    assert.equal(result.kind, 'normal_request');
    assert.ok(result.matchedKeywords.includes('pain'));
  }],
  ['wellness positive responses', () => {
    assert.equal(classifyTranscript("I'm okay").kind, 'wellness_positive');
    assert.equal(classifyTranscript('yes all good').kind, 'wellness_positive');
  }],
  ['wellness negative responses', () => {
    assert.equal(classifyTranscript('no, not okay').kind, 'wellness_negative');
    assert.equal(classifyTranscript('I feel bad').kind, 'wellness_negative');
  }],
  ['unclear help is retained', () => {
    const result = classifyTranscript('help please');
    assert.equal(result.kind, 'wellness_unclear');
    assert.deepEqual(result.matchedKeywords, ['help']);
  }],
  ['unrelated transcripts are ignored', () => {
    const result = classifyTranscript('the sun is bright today');
    assert.equal(result.kind, 'ignored');
    assert.ok(result.confidence < 0.25);
  }]
];

let passed = 0;
for (const [name, run] of tests) {
  run();
  passed += 1;
  console.log(`✓ ${name}`);
}
console.log(`${passed} classifier tests passed.`);
