# Final verification record

Rerun started **2026-12-06 01:45 UTC / December 5, America/New_York**.
The tested HEAD was `0029a09f704c414480f752cec886185fd3be1e19`; application
source was `97c49687b8542b0fbf2fecb38a1a1dd97416caec`. Stage 4 is documentation
and evidence only. Final package validation is recorded separately after assembly.

| Checkpoint | Ordinary passes | Expected failures | Normal-run skips | Separate emulator passes | Evidence |
| --- | ---: | ---: | ---: | ---: | --- |
| Stage 1 | 220 | 5 | 3 | 3 | [Normal](../evidence/01-test.txt), [emulator](../evidence/08-firebase-retry.txt), [baseline](../baseline-verification.md) |
| Stage 2 | 324 | 0 | 13 | 13 | [Checks](../evidence/20-final-checks.txt), [emulator](../evidence/21-final-firebase.txt), [results](../evidence/final-results.json) |
| Stage 3 | 368 | 0 | 19 | 19 | [Checks](../evidence/stage3/19-final-checks.txt), [emulator](../evidence/stage3/20-final-firebase.txt), [results](../evidence/stage3/final-results.json) |
| Stage 4 rerun | 368 | 0 | 19 | 19 | [Checks](../evidence/stage4/01-final-checks.txt), [emulator](../evidence/stage4/02-final-firebase.txt), [results](../evidence/stage4/final-results.json) |

The stored Stage 1 summary explicitly separates 220 ordinary passes from five
expected failures; baseline source contains five `it.fails` assertions.
Those five defects were corrected before their tests became ordinary assertions.
There are no current expected-failure assertions. Current 19 skips belong to four
emulator-only files and pass in their separate run; do not add skips to failures or
claim they were removed. [Progression audit](../evidence/stage4/progression-audit.json)
reconciles stored logs and the original expected-failure count.

| Final command | Actual result | Scope / qualification |
| --- | --- | --- |
| `pnpm test` | Exit 0; 368 passed, 19 skipped | Controlled unit/DOM mocks; 18 passing files and four emulator files skipped |
| `CI=1 FIREBASE_PROJECT_ID=demo-signal pnpm test:firebase` | Exit 0; 19 passed in four files | Local Auth/Firestore only; includes isolation, transactions, roles and concurrent quota |
| `pnpm lint` | Exit 0 | Existing configured lint scope |
| `pnpm format:check` | Exit 0 | Existing configured source scope; does not format all Markdown |
| `pnpm test:isolation` | Exit 0 | Existing 22 dedicated test files; no embedded tests |
| `pnpm exec tsc --noEmit --incremental false` | Exit 0 | Whole-project static type check |
| `git diff --check` | Exit 0 | Tracked diff whitespace; package audit checks newly created documentation too |
| `node scripts/validate-sprint3-progress.mjs` | Exit 0 | 21 tasks, 13 criteria, 100 possible points; structural consistency, not awarded grades |
| `pnpm build` | Exit 1; blocked before compilation | Figma environment ID unavailable in ordinary shell |

The build reports `Environment ID could not be resolved`. The platform-owned
Make connection/lifecycle is unavailable here; no dummy environment values,
backend initialization, auth relaxation or config rewrite was used. The Stage 3
[preview observations](../evidence/stage3/18-preview-observations.txt) also record
unavailable browser/CLI and refused preview connection. Production route-table,
public-route and applicable image checks have not been completed. S3-21 remains
blocked. Do not describe the build as successful or as a proven application defect.

## Assurance boundaries

- **Automated:** parser, planner and input behavior; mocked UI approval paths,
  network transport and provider failures. No real Canvas or Google request.
- **Emulator:** actual synthetic persistence/auth/rules, independent quota clients,
  concurrent imports and controlled race regressions. Emulator output includes
  metadata lookup warnings; successful tests do not certify cloud credentials.
- **Manual acceptance:** zero current independently recorded demonstrations.
  [Checklist](manual-acceptance-checklist.md) remains unchecked; original-criteria
  gaps remain in the [matrix](../acceptance-matrix.md).
- **Production assurance:** build/Make, browser sessions, egress/TLS, deployed
  IAM/rules/indexes, provider retention/billing and final route verification pending.

No existing test/control was removed or weakened in Stage 4. Historical logs
remain unchanged. [Package validation](../evidence/stage4/package-validation.txt)
checks link targets, rubric totals, recorded chart values, script timing, tracker
consistency and application-source preservation. These checks validate packaging,
not actual video recording, professor approval or deployed operation.
