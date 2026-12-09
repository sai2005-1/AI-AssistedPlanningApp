# Julian’s local boot and visual smoke-test report

Recorded December 8, 2026 (America/New_York). This is the report-received date;
the actual run date/time was not supplied. Codex transcribed Julian’s statements.

| Field | Actual evidence / limit |
| --- | --- |
| Tester | Julian, reporting his own local observation in this conversation |
| Requested review baseline | `b669309f26fc487adfa9ebeb11a7078a17133fd1` on `sprint3/final-delivery`; independently checked terminal HEAD for the manual run was not supplied |
| Runtime | Julian reports running `pnpm dev:emulator` locally and accessing the authenticated application in a browser |
| Configured data mode | At that baseline, the script selects Firebase emulator mode, project `demo-signal`, Auth/Firestore/Storage and Next development server. Actual service startup output was not supplied for inspection |
| Expected / observed | Local launch and usable application: Julian reports successful boot, authenticated access and visual inspection of all feature areas; everything appeared operational with no obvious errors observed |
| Result | User-reported local boot and visual smoke test successful; no criterion-level functional pass |
| Supporting evidence available | Julian’s initial report and explicit follow-up in this conversation; no terminal transcript, screenshots or recording attached/available in the reviewed repository evidence |
| Referenced terminal evidence | Julian requests use of his actual terminal output. It is referenced but unavailable to this assistant; no output or timestamp is reconstructed. Attach a sanitized original transcript before citing it as inspected evidence |
| Reviewer | No independent human reviewer or review date supplied |

Julian explicitly instructed: “Mark individual functional checks that were not
explicitly exercised as unverified, including account isolation, edge cases,
retained-database restart, and production deployment.”

The assistant requested individual results for authentication/isolation, import and
course linkage, dashboard, Advisor approval, exam planning, conflict/Undo, team
permissions/deadlines, retained-database restart and accessibility/layout. Julian
confirmed the general visual smoke test only. All individual checklist boxes and
all 62 acceptance-matrix classifications remain unchanged: 37 automated,
7 implemented/unverified, 10 partial, 8 outstanding/blocked; zero Manual rows.
Authenticated access alone does not prove signup/login/logout or protected-route
behavior. Visual inspection does not prove data mutations, edge cases, persistence,
live provider behavior, independent review or production delivery.

For any later individual result, record actual SHA, run date/time/timezone, steps,
inputs, expected/observed outcomes, service/data mode, original supporting evidence
and tester/reviewer. Preserve this limited report and earlier automated evidence.
