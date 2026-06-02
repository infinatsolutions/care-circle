# Architecture

## App architecture

Care Circle v1 is a single universal Expo app built with React Native, React Native Web, Expo Router, and TypeScript. The `app/` directory owns routing, while `src/` contains shared components, hooks, services, theme tokens, utilities, and pure domain logic.

The app has two primary modes:

1. **Care recipient mode** for voice-first input, typed fallback, test transcripts, wellness checks, and privacy notices.
2. **Caregiver mode** for local request review, alert resolution, all-clear events, and simulation-only emergency UI.

## Domain classifier

`src/domain/classifier.ts` is pure TypeScript and has no React Native or Expo dependency. The exported `classifyTranscript(input)` function normalizes text, checks distress phrases before normal request phrases, handles wellness responses without a wake word, and returns a structured `ClassificationResult`.

This separation keeps safety-sensitive classification logic testable with Vitest and portable to future services if the product later adds a backend.

## Speech adapter strategy

Speech is isolated behind `src/services/speech.ts` and `src/hooks/useSpeechInput.ts`.

- On web, the adapter attempts to use browser `SpeechRecognition` or `webkitSpeechRecognition` when available.
- On unsupported browsers, it reports a graceful fallback and the UI continues to work with typed input.
- On native Expo targets, v1 intentionally uses typed/simulated voice input rather than claiming always-on background wake-word behavior.
- Expo Speech provides best-effort spoken wellness and emergency-demo guidance when supported.

## Local persistence

`src/services/persistence.ts` persists `CareCircleState` using `@react-native-async-storage/async-storage`, which works across Expo native and web-supported environments. A memory fallback protects tests and constrained environments from storage failures.

Persisted data includes requests, alerts, transcript history, active mode, listening state, wellness interval, and last wellness check time. The app saves `listening` as false so reloads do not pretend microphone capture is still active.

## Why universal instead of iOS-only

The product requirement is to support iOS, Android, and web from one shared codebase. Expo and React Native Web allow the UI, state management, classifier, documentation, and tests to remain consistent across platforms while still supporting platform-specific speech capability checks.

An iOS-only Swift project would not satisfy Android/web access, would duplicate domain logic, and would make caregiver dashboard use from a desktop browser harder.

## Future backend path

A production path could add an explicit privacy-reviewed backend for opt-in care circles:

- encrypted account and household membership;
- consent-aware caregiver invitations;
- audited alert delivery;
- push notifications with delivery-state tracking;
- secure sync of requests and wellness events;
- observability for reliability without storing unnecessary audio/transcripts.

Any backend work should include a privacy review, threat model, data retention plan, and clear product language that avoids medical-device or guaranteed-response claims.
