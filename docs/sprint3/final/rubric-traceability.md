# Final rubric traceability matrix

## December 8 closeout — current status

[PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29) was merged into `main` with history preserved at [`16bdc825`](https://github.com/sai2005-1/AI-AssistedPlanningApp/commit/16bdc8259eeb23b81103a28d8980ae7ceb9708a4). GitHub Issues #2, #3, #4, #9, #18, #19 and #25 were updated and #30–36 created; all 14 were re-read as open with the current evidence. [Signal — Sprint 3](https://github.com/users/robertsjulian/projects/1) was created on December 8, 2026, at 8:46:10 PM EST, according to the user's Codex CLI verification. It contains 14 unique open items with recorded priorities/statuses. The board is private; formal repository linking was rejected because the owners differ. Its overview links the repository and its items reference repository issues. The board is a late-sprint snapshot, not evidence of historical board maintenance. The private board was not independently accessible to this connector.

Recorded verification remains 376 ordinary passes, zero expected failures and 23 separate emulator passes at source `96ed820`; Julian reported successful local boot, authenticated access and visual inspection, not individual functional acceptance. Retained-database restart, production/Make assurance, original acceptance gaps, human review, five-person contribution evidence, team reflections and recording links remain unresolved or unconfirmed. No additional verified hours, rubric points, deployment or coursework submission are claimed.

See [submission page](SUBMISSION.md) and [closeout evidence](closeout.md). Earlier checkpoint statements below describe the state at the time, not current authorization or remote status.

## December 8 manual evidence and integration update

Julian reports successful `pnpm dev:emulator` boot, authenticated browser access
and visual inspection of all feature areas with no obvious errors observed.
This is a **user-reported local visual smoke test**. Individual functional checks,
account isolation, edge cases, retained-database restart and production remain
unverified. The run timestamp and independent terminal HEAD were not supplied;
the referenced terminal output is unavailable for inspection. Review baseline:
`b669309f26fc487adfa9ebeb11a7078a17133fd1`.

See [actual report](manual-smoke-report.md) and
[integration handoff / merge and submission gates](integration-handoff.md).
No individual acceptance row or task is promoted to verified. Earlier checkpoint
statements below retain their historical context; current local boot access
supersedes earlier claims that no local browser could be reached.

Rubric supplied by the user: four deliverables totaling **100 possible points**.
This is evidence coverage, **not predicted or awarded grades**. Every tracker
`points_awarded` value remains null; no task is promoted to verified by packaging.
The full course instructions/AI policy must still be checked by the team.

## Deliverable 1 — Security Analysis — 20 possible points

| ID | Criterion | Possible points | Supporting evidence | Outstanding requirements |
| --- | --- | ---: | --- | --- |
| R01 | Application-specific concerns | 6 | [Security S01–S06](security-analysis.md) | Human review of assets, boundaries and priorities. |
| R02 | McCumber’s Cube application | 6 | [Nine goal/state rows × three control strategies](security-analysis.md) | Confirm required practices/training; they are not claimed adopted. |
| R03 | Consequences and severity | 4 | [Six consequence/severity assessments](security-analysis.md) | Review qualitative severity and deployment prerequisites. |
| R04 | Appropriate, prioritized mitigations | 4 | [Controls and residuals](security-analysis.md), [follow-ups](github-sync-plan.md) | Operator policy/IAM/egress/provider decisions and human risk review. |

## Deliverable 2 — Implementation Progress — 40 possible points

| ID | Criterion | Possible points | Supporting evidence | Outstanding requirements |
| --- | --- | ---: | --- | --- |
| R05 | User stories and functionality | 20 | [62-row acceptance matrix](../acceptance-matrix.md), [report](report.md#implementation-progress) | 37 automated / 7 unverified / 10 partial / 8 blocked; local visual smoke reported only. Original gaps and design acceptance remain. |
| R06 | Code quality, integration and testing | 15 | [Final rerun](verification.md), [critical review](../stage3-review.md), [source correction](../evidence/stage4/local-commits.txt) | Human review, full browser workflow/restart and Make production-delivery checks. |
| R07 | Individual GitHub commit contributions | 5 | [Actual local log and five-person worksheet](contribution-evidence.md) | Not established: five real, meaningful Sprint 3 contributions with confirmed identities and approved remote evidence. |

## Deliverable 3 — Sprint Management — 20 possible points

| ID | Criterion | Possible points | Supporting evidence | Outstanding requirements |
| --- | --- | ---: | --- | --- |
| R08 | Updated backlog, GitHub Issues and Project board | 10 | [Local backlog](../backlog.md), [Issues](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues), [Project board](https://github.com/users/robertsjulian/projects/1), [closeout evidence](closeout.md) | Seven Issues updated and seven created; late board creation, private visibility, formal linking limitation and team confirmation remain disclosed. |
| R09 | Actual burndown chart | 5 | [Chart](burndown.svg), [original observations](../burndown.csv) | Two real dated observations, zero human-verified completion; provisional estimates and unestimated additions disclosed. Team sprint dates/capacity unconfirmed. |
| R10 | Prioritization and remaining tasks | 5 | [Prioritized live follow-ups](closeout.md), [tracker](../progress.json) | Human ownership, capacity and policy decisions; no retroactive assignments. |

## Deliverable 4 — Sprint Documentation — 20 possible points

| ID | Criterion | Possible points | Supporting evidence | Outstanding requirements |
| --- | --- | ---: | --- | --- |
| R11 | Implementation progress and evidence | 8 | [Final report](report.md), [verification](verification.md), [submission index](README.md) | Actual recordings, manual results and accessible authorized remote/portal evidence still required. |
| R12 | Technical challenges and engineering decisions | 7 | [Report rationale](report.md#technical-challenges-and-engineering-decisions), [ten Stage 3 findings](../stage3-review.md), [three reproduced external-review defects](../external-review-report.md) | Human review and actual team discussion; same AI assisted implementation/review. |
| R13 | Sprint reflection and next steps | 5 | [Engineering observations](report.md#reflection-next-steps-and-ai-attribution), [process script](scripts/recording-b-team-process.md), [personal checklist](julian-checklist.md) | Each member must supply genuine reflection; no invented retrospective, full AI policy/submission instructions absent. |

Recording scripts are available; actual recording completion and URLs have not been confirmed in this closeout: [Product, 8:30 plan](scripts/recording-a-product.md)
and [Team process/dynamic presentation, 8:45 plan](scripts/recording-b-team-process.md).
All five named speaking roles are proposed and require team confirmation.
