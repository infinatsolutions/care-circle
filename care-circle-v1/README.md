# Care Circle v1

Care Circle v1 is a privacy-first, voice-assisted caregiving demo for an older adult living alone. It helps a care recipient speak or type short requests, classifies them locally, and shows a caregiver-oriented feed for normal requests, distress alerts, and wellness check outcomes.

## Why this exists

The app explores how a simple, accessible, local-first interface can reduce friction for everyday caregiving moments: asking for water, logging wellness check-ins, and making urgent situations visually obvious to a caregiver. It is intentionally built as a universal Expo TypeScript app so the same product can run on iOS, Android, tablets, and the web.

## Not a medical device / safety disclaimer

Care Circle v1 is **not a medical device**, does **not** provide guaranteed emergency response, and must not be relied on for life-safety monitoring. The app does not call 911, send SMS, contact emergency services, or dispatch help. Any emergency-contact or 911 UI is clearly labeled as demo/simulation-only.

If this were used beyond a demo, families and care teams would still need a real emergency plan, professional review, consent processes, and platform-specific reliability testing.

## Privacy-first behavior

- No cloud backend is included in v1.
- Demo data is stored locally on the device/browser through Expo-compatible storage.
- Browser speech recognition is used only when the browser supports it and the user starts listening.
- Native Expo builds use typed/simulated voice input in v1; no unsupported always-on background wake-word behavior is claimed.
- Audio is handled locally where supported, although browser speech recognition implementations may use browser/vendor services depending on the user's browser.


## One-command macOS setup and launch

For a local macOS development machine, run:

```bash
cd care-circle-v1
npm run setup:macos
```

The script installs/configures Xcode Command Line Tools, Homebrew, Git, a supported Node.js LTS runtime, Watchman, target-specific simulator tooling where practical, project dependencies, health checks, and then launches Expo. Use `-- --target ios`, `-- --target android`, `-- --target start`, `-- --doctor`, or `-- --no-launch` to customize it. If your Mac has a very new Node version such as Node 26, the script temporarily prefers Homebrew `node@22` for Expo compatibility in that shell.

## Install

```bash
cd care-circle-v1
npm install
```

## Run on mobile and web

```bash
npm run start
npm run web
npm run ios
npm run android
```

- `npm run web` launches the React Native Web version through Expo.
- `npm run ios` and `npm run android` launch Expo targets for simulator/device workflows.

## Test and quality checks

```bash
npm run typecheck
npm run test
npm run lint
```

The classifier tests cover normal requests, distress alerts, wellness positive responses, wellness negative responses, unclear help messages, and ignored transcripts.

## Platform limitations

- Web speech recognition depends on `SpeechRecognition`/`webkitSpeechRecognition` browser support and microphone permission.
- Native Expo speech recognition is simulated/typed in v1 to avoid false claims about background wake words or always-on listening.
- Expo Speech is used for best-effort spoken guidance where supported.
- Local storage can be cleared by the user, browser, simulator, or OS.

## Core flows

- **Normal request:** “help I need water” creates a blue caregiver feed item.
- **Distress alert:** “help I’ve fallen” creates a red alert, speaks demo guidance when supported, and shows simulation-only emergency buttons.
- **Wellness check:** “I’m okay” logs a green all-clear; negative or missed checks create amber wellness alerts.
