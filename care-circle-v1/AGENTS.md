# AGENTS.md — Care Circle v1

## Repository conventions

- Keep the app universal: Expo, React Native, React Native Web, Expo Router, and TypeScript.
- Keep domain logic pure and testable in `src/domain/`.
- Keep platform integrations behind adapters in `src/services/` and hooks in `src/hooks/`.
- Prefer accessible React Native components with large touch targets, readable typography, and clear accessibility labels.
- Do not add placeholder TODOs for required behavior; either implement the behavior or document a limitation.

## Commands

```bash
npm run setup:macos
npm install
npm run start
npm run web
npm run ios
npm run android
npm run typecheck
npm run test
npm run lint
```

## Safety constraints

- Do not add real emergency calling without explicit approval.
- Do not add cloud sync without a privacy review.
- Do not claim medical-device behavior.
- Do not make the app iOS-only.
- Do not claim always-on background wake-word support unless it is implemented, tested, and approved for each target platform.

## Privacy constraints

- v1 is local-first and has no backend.
- Be explicit when browser speech recognition may rely on browser/vendor behavior.
- Avoid collecting or persisting audio files.
