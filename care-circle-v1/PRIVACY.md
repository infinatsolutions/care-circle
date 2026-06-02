# Privacy

## No cloud backend in v1

Care Circle v1 has no cloud backend. It does not upload transcripts, audio, requests, alerts, or wellness events to an application server.

## Local-first storage

Requests, alerts, transcript history, active mode, listening state, wellness interval, and last wellness check time are stored locally through Expo-compatible AsyncStorage. Local data may be removed by browser settings, simulator resets, app uninstall, or OS storage cleanup.

## Speech recognition caveats by platform

- **Web:** The app uses browser `SpeechRecognition`/`webkitSpeechRecognition` only when available and only after the user starts listening. Browser implementations vary; some may use browser/vendor services to process audio. Users should review their browser's microphone and speech privacy behavior.
- **iOS/Android through Expo:** v1 does not implement native always-on recognition or background wake words. It provides typed/simulated voice input and best-effort speech synthesis through Expo Speech.
- **Unsupported environments:** The app remains usable through typed input and test buttons.

## No real emergency dispatch

Care Circle v1 does not call 911, send SMS, call emergency contacts, notify caregivers through a backend, or dispatch help. Emergency-contact and 911 actions in the UI are demo/simulation-only and are labeled that way.

## Recommended production privacy work

Before production use, complete:

- informed consent flows for care recipients and caregivers;
- data minimization and retention policy;
- encryption at rest and in transit for any sync feature;
- abuse and unauthorized-access threat modeling;
- audit logs for caregiver access;
- accessibility and safety review with target users;
- legal review of medical-device, emergency-response, and healthcare privacy claims;
- clear incident escalation language that does not promise guaranteed response.
