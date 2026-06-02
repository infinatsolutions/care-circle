# Testing

## Automated tests

Run:

```bash
npm run test
```

The Vitest suite validates the pure classifier in `src/domain/classifier.test.ts`.

Expected classifier outputs:

| Input | Expected kind | Expected outcome |
| --- | --- | --- |
| `help I need water` | `normal_request` | Adds a blue request to the caregiver feed. |
| `help I’ve fallen` | `distress_alert` | Adds a red alert and speaks emergency-demo guidance when supported. |
| `I’m okay` | `wellness_positive` | Logs a green all-clear wellness event. |
| Missed wellness check | `wellness_missed` alert event | Adds an amber caregiver alert through the wellness panel simulation. |

## Manual test cases

1. Install dependencies with `npm install`.
2. Launch web with `npm run web`.
3. Confirm the app opens in care recipient mode with a large header, listening status, voice panel, typed fallback, test buttons, wellness panel, and privacy note.
4. Tap **Test: I need water**.
   - Switch to caregiver mode.
   - Confirm a blue normal request appears.
   - Confirm **Claim** changes the request status and **Resolve** removes it from open requests.
5. Tap **Test: I’ve fallen**.
   - Confirm a red distress alert appears.
   - Confirm emergency buttons are labeled demo/simulation-only.
   - Confirm the app does not call 911, send SMS, or contact services.
6. Tap **Test: I’m okay**.
   - Confirm a green all-clear event appears in the alert log as resolved.
7. Use the wellness panel.
   - Tap **Ask “Are you okay?”** to update the check time and speak a prompt where supported.
   - Tap **Not okay** to create an amber wellness alert.
   - Tap **Simulate missed check** to create an amber missed-check alert.
8. Resize the browser to phone, tablet, and desktop widths and confirm the layout remains readable and touch targets remain large.

## Additional checks

```bash
npm run typecheck
npm run lint
```

TypeScript should pass with strict settings. Lint should report no errors; warnings should be treated as cleanup opportunities.
