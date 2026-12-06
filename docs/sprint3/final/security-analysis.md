# Signal security analysis — final consolidated view

Current source `96ed820`; [external-review reproductions](../external-review-report.md)
and [current rerun](verification.md). Earlier Stage 4 evidence remains historical. This is a bounded
local assessment using synthetic fixtures, mocks and Firebase emulators. It is
not a deployment penetration test or certification. The [original audit and
historical dispositions](../security-analysis.md) and [Stage 3 review](../stage3-review.md)
preserve discovery history and failing-before/passing-after cases.

## Assets, trust boundaries and severity

Assets include private calendar URLs/content, sessions, student profiles,
course/task relationships, team membership, deadlines, advisor conversations and
provider budget. Boundaries are browser → authenticated action → Firebase Admin
repository; untrusted feed → transport/parser → stored schedule; and voluntary
advisor text → server → Google. Figma/Payload Admin authentication remains a
separate platform control plane. Admin SDK access bypasses client rules, so server
ownership checks and operator IAM are essential in addition to deny-all rules.

High means potential cross-boundary disclosure or substantial service interruption;
Medium means meaningful correctness, privacy or cost impact with prerequisites.
These qualitative engineering judgments are neither CVSS scores nor demonstrated
production exploitation. P1 is a release/review gate; P2 follows core safeguards.
No residual risk has a fabricated human acceptance.

| ID / concern | Consequences and severity | Implemented mitigation and evidence | Residual risk / priority and next owner |
| --- | --- | --- | --- |
| S01 Calendar destinations | High potential: an authenticated caller could induce internal requests or expose calendar-like internal content if egress permits. No production exploit demonstrated. | Public-address classification including mapped/numeric/IPv6 cases; protocol/credential checks at each hop; manual redirects and downgrade rejection; validated address pinned into connection lookup with original TLS hostname. Fifty mocked policy cases in `calendar-source.test.ts`. | Mock sockets do not prove deployed routing, DNS/TLS or egress. HTTP remains supported. P1 operator review of HTTPS/host/egress policy and actual deployed transport, S3-05. |
| S02 Calendar integrity | Medium: shifted exams, extra recurrences, corrupted descriptions and normalized invalid dates can persist and mislead students. Five initial local defects were confirmed. | Ordinary passing regression fixtures for escaped backslashes, TZID/DST, INTERVAL, EXDATE, impossible dates; strict user dates; stable import identities; unsupported RECURRENCE-ID and RDATE rejected before saving. `ics.test.ts`, `user-date.test.ts`, emulator duplicate/completion assertions. | Supported DAILY/WEEKLY subset; custom VTIMEZONE, overrides and RDATE unsupported (RDATE rejected with expanded-event guidance). Legacy link migration and original syllabus/date-review criteria remain open. P2 human calendar review and documented compatibility policy, S3-06/07/12. |
| S03 Shared AI quota | Medium: separate process counters could permit quota/cost amplification and deny service. | Shared transactional Firestore admission: ten requests per account per 60 seconds; independent concurrent clients, expiration/account separation, corrupt active state and action fail-closed cases in `advisor-quota.test.ts` and `advisor-actions.test.ts`. | Not a project billing cap or account-creation control; Firestore contention/cost, clock, IAM, cleanup/TTL and provider policies need operators. P1 configuration assurance; P2 cost policy, S3-10/11. |
| S04 Sensitive disclosures and approvals | Medium: users may volunteer identifiers, secrets or private academic details; clearing local chat may be mistaken for provider deletion. | Specific privacy notice, allowlisted context, clear-chat limitations; server-only credentials; local commands and exam replacement require fresh explicit approval. DOM/action tests reject cancelled or stale consent. | Provider tier, retention and terms unverified; voluntary sensitive input remains possible. Source separation is not a production bundle audit. P1 provider decision/student notice review, S3-11. |
| S05 Authorization and relationship integrity | High potential: cross-account access or unauthorized team changes would affect confidentiality/integrity. **No bypass was demonstrated.** | Session UID-derived ownership; foreign task/course/event/team mutations rejected; creator/member/assignee role matrix; anonymous and signed-in client denials; transaction checks prevent course-delete/completion races and delete obsolete allocations. Explicit app-generated flexibility gates moves/Undo; imports stay fixed. Twenty-three real emulator tests plus action/auth mocks. | Cloud sessions, IAM, deployed rules/indexes and browser flows unverified. P1 human security review and authorized configuration proof, S3-08/09/21. |
| S06 Resource exhaustion | High potential: oversized responses or expensive recurrence/exclusion processing could occupy server resources. | Streamed byte cap 5,000,000 and shared 20-second request budget; source event cap 5,000, property/work budgets 20,000, series cap 100, output cap 1,000/year horizon; UID limit 1,024 characters. EXDATE work charged before conversion. Negative fixtures cover limits/failures. | OS DNS resolution itself cannot be cancelled; maximum-feed latency and platform CPU/memory/egress caps unproven. Imports can partially persist and require idempotent retry. P1 operator resource limits, P2 controlled load/latency assessment, S3-05/07/21. |

## McCumber's Cube: goals × information states × control strategies

Each row covers one goal/state pair; its three control columns account for all
27 intersections. **Implemented** technology is supported by local tests.
Practices and education listed as **required** are recommendations until a human
confirms them. A table entry does not establish training or policy adoption.

| Goal / state | Technology | Practices and policy | Education / awareness |
| --- | --- | --- | --- |
| Confidentiality / storage | Owner-scoped repositories; private client-rule denials; quota stores counters rather than prompt bodies (S03/05) | Required: least-privilege Admin IAM, data retention and access review | Explain Admin SDK bypass of client rules and safe synthetic evidence |
| Confidentiality / transmission | Pinned public feed connections; HTTPS hostname identity; server-side advisor credentials (S01/04) | Required: egress/HTTPS decision and provider-tier review | Warn against private URLs, passwords and student identifiers in recordings/prompts |
| Confidentiality / processing | Allowlisted advisor context; no automatic attachment of all records (S04) | Required: review changes to data flow and error disclosure | Explain voluntary external processing and Local command alternative |
| Integrity / storage | Transactional ownership/course checks, import identities, retirement of obsolete allocations, explicit-flexibility move/Undo gating, role-based team writes and completion preservation (S02/05) | Required: human review of relationship invariants and cloud configuration | Show that UI restrictions and TypeScript alone do not authorize writes |
| Integrity / transmission | Redirect/scheme policy and untrusted ICS treated as input, not executable content (S01/02) | Required: preserve fixture provenance and review feed compatibility | Ask students to inspect imported times and recurrence results |
| Integrity / processing | Strict civil dates, timezone/recurrence handling, bounded parser subset, fresh approval (S02/04) | Reproduced regressions fixed before converting expected failures; required human sign-off | Demonstrate DST/EXDATE examples and unsupported-format errors |
| Availability / storage | Shared atomic quota; bounded repository queries; deny-all quota client access (S03/06) | Required: contention, cost, expiry cleanup and project spending policy | Explain why per-account counters are not a total billing cap |
| Availability / transmission | Stream byte cap, total deadline, finite redirects (S01/06) | Required: platform network/resource caps and DNS caveat acceptance | Explain retry messages and size limits; avoid repeated failing imports |
| Availability / processing | Source/property/work/UID/output budgets; bounded planning inputs (S02/06) | Negative fixtures cover costly early work; required max-feed latency review | Explain that slicing final output alone cannot bound computation |

## Evidence and release gates

[Stage 4 command logs](verification.md) distinguish normal/mocked tests from real
local emulator persistence. No production endpoints, real student data or live
Google calls were used. Source-level key isolation and consent checks pass locally;
provider operations and deployed bundle secrecy have not been certified.

Required human decisions: approved destination/HTTPS policy; operator egress and
resource restrictions; least-privilege service credentials/rules/indexes; provider
privacy/budget/retention/cleanup policy; supported ICS subset and legacy migration;
and the original exam timing contract. Legacy unmarked study blocks stay fixed; no migration or import-flexibility UI is added. Owners remain unassigned until confirmed.
[Proposed follow-up issues](github-sync-plan.md) keep these risks in the backlog.
Do not close security tasks based only on this document or claim complete SSRF prevention.
