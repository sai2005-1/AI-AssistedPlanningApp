# Current external-review security disposition

All three reported calendar/scheduling integrity defects at `c6d7655` reproduced
and were corrected at `96ed820`: obsolete allocations are retired transactionally,
only explicitly flexible app-generated study blocks move, and unsupported RDATE
rejects the feed before persistence. See [reproduction/evidence](external-review-report.md)
and the [updated McCumber analysis](final/security-analysis.md). Current full
verification is 376 ordinary and 23 emulator passes; human/production gates remain.
The earlier sections below are preserved historical snapshots.

---

# Current consolidated security deliverable

Read the [final application-specific McCumber analysis](final/security-analysis.md)
for six current concerns, consequences/severity, implemented local controls,
27 Cube intersections and prioritized residual-risk decisions.
[Final rerun](final/verification.md): 368 ordinary / 19 emulator passes; no
current manual/production certification. Source remains `97c4968`.
The earlier audit and dispositions below are preserved historical evidence.
Stage 4 did not change application security code or accept risk on behalf of humans.

---

# Signal Sprint 3 security analysis

## Current Stage 3 verification and McCumber coverage

[Critical review](stage3-review.md) independently challenges Stage 2 assertions
with retained failing-before/passing-after cases; the same AI assisted both stages,
so human independent review remains required. [Final results](evidence/stage3/final-results.json)
at `97c4968` show 368 ordinary passes, zero expected failures and 19 emulator passes.
No production attack, real student-data test or paid provider call occurred.

| Concern | Current verified local controls | Residual / required human decision |
| --- | --- | --- |
| S01 destinations | Classification, redirects, numeric/mapped/IPv6 cases, vetted address-family/lookup callback and deadline propagation | Mock transport is not deployed routing/TLS/egress certification; HTTP remains supported |
| S02 integrity | Five original parser regressions; explicit unsupported-override rejection; strict task/team civil dates; complete supported topic coverage | Bounded parser subset; custom VTIMEZONE/overrides unsupported; original syllabus review/date-interpretation acceptance incomplete |
| S03 quota | Concurrent independent Firestore clients; exact admission budget, expiry/account separation, corrupt active state rejection and action fail-closed behavior | Not a project spending/account-creation cap or full multi-server HTTP test; provider/IAM/TTL policy unknown |
| S04 disclosure | Specific sensitive-data notice, allowlisted Gemini context, clear-history separation and fresh explicit mutation/replacement approval | Voluntary sensitive text and provider tier/retention remain unresolved |
| S05 authorization | Owner/team role matrix, signed-in and anonymous deny-all rules, course/task transaction integrity and completion-race correction | No bypass demonstrated; browser/cloud sessions, deployed rules/IAM and human review remain gates |
| S06 resource bounds | Actual stream bytes/total deadline; property/recurrence/exclusion budgets; bounded UID, output and repository queries | OS resolver cannot itself be cancelled; maximum-size import latency and deployment resource caps unproven |

The [McCumber goals/state/control-strategy tables](stage3-review.md#mccumbers-cube-implemented-control-coverage)
map confidentiality, integrity and availability across storage/transmission/
processing and technology/practices/education. Evidence types and assumptions are
explicit; no team risk acceptance or instructor approval is invented. The
following Stage 2/Stage 1 sections are preserved historical snapshots, not current
claims that mitigations are unimplemented. Verify production delivery stays pending.



## Stage 2 disposition (local evidence, review pending)

The source findings below are the preserved Stage 1 analysis. Current mitigation
results are in the [Stage 2 report](stage2-report.md), at tested source `91c79fb`.

| Finding | Local result | Retained risk / next gate |
| --- | --- | --- |
| S01 | Per-hop URL/IP/DNS policy; pinned sockets; HTTPS identity retained; 40 mocked cases | Deployment egress/routing and human review remain unverified; no complete SSRF guarantee |
| S02 | Five expected failures corrected; DST/recurrence/duplicate/invalid-input regressions pass | Bounded DAILY/WEEKLY subset; unsupported rules/custom VTIMEZONE/override semantics remain outside contract |
| S03 | Atomic shared Firestore quota; independent-client concurrent test and fail-closed action behavior | Provider/project spending, account creation, Firestore cost, IAM and optional TTL decisions |
| S04 | Specific sensitive-data notice, Clear chat limits and unchanged explicit mutation approval | User-provided sensitive text and unknown provider tier/retention policy |
| S05 | Expanded owner/team/session matrix and direct authenticated client-rule denials pass | Deployed IAM/rules and full browser/cloud auth assurance; no bypass was demonstrated |
| S06 | Stream bytes/deadline and parser source/property/recurrence/output budgets enforced | OS DNS lookup itself is not cancellable; deployment resource/egress limits unverified |

No residual risk has a fabricated human acceptance. Mitigation source/test evidence
is distinct from production verification. See S3-17/21 and the report for the
actual build/browser/Make blockers and human decisions still required.



Source review on December 4, 2026, at
`9dba86d07e956d5b8f11a1e4bde4b1337fc0e79d`. Line numbers below refer to that
unchanged source. This is a bounded source/local-test review, not a penetration
test or certification. No external production infrastructure was probed.
No credentials, real student data or private calendar URLs were inspected.

## Assets, boundaries and assessment method

Assets: app session cookies; profiles and usernames; tasks, deadlines and course
relationships; team membership/deliverables; private calendar feed content/URLs;
Gemini service budget and voluntarily submitted conversation. Boundaries:
browser → authenticated Server Action → Firebase Admin repository; calendar
fetch → user-selected external host; advisor adapter → Google; Figma/Payload
admin control plane → platform services. Admin SDK calls bypass client rules,
so server ownership checks are part of the security boundary, not optional UI
validation. This distinction follows [Firebase's rule documentation](https://firebase.google.com/docs/firestore/security/rules-conditions).

Classification distinguishes an **observed weakness** in source, a **confirmed
local defect**, a **conditional/potential risk**, and an **adequately mitigated
concern with incomplete verification**. No exploitability of deployment egress,
cloud IAM, provider settings or server topology is inferred from source.

Severity is qualitative: High means plausible cross-boundary exposure or
substantial service interruption; Medium means meaningful data correctness,
privacy or cost impact with prerequisites/limits; Low means limited residual
impact or an assurance gap. Priority P1 is the first implementation/verification
wave; P2 follows core safeguards. These are engineering judgments, not CVSS
scores, evidence of exploitation, or instructor-awarded points.

## McCumber's Cube application

All three axes are considered: confidentiality/integrity/availability;
storage/transmission/processing; technology/practices/education. This matrix
makes the 27 intersections explicit. Controls marked as proposed below are not
implemented simply because they appear in this analysis.

| Information characteristic / state | Technology | Policies and practices | Education and awareness |
| --- | --- | --- | --- |
| Confidentiality / storage | Existing owner predicates, httpOnly session; proposed broader team denial tests (S05) | Least-privilege Admin credentials; review access changes; confirm retention (S04/05) | Teach that deny-all client rules do not constrain Admin SDK; never commit student fixtures |
| Confidentiality / transmission | Existing server-only Gemini key; proposed pinned public calendar egress (S01/04) | Review provider handling and approved destinations; forbid private feed links in evidence | Explain external processing and how to use local commands instead (S04) |
| Confidentiality / processing | Existing Gemini input allowlist and no automatic record attachment (S04) | Use synthetic prompts, sanitize errors, inspect data-flow changes in review | Warn against passwords, identifiers and sensitive text in voluntary prompts |
| Integrity / storage | Existing ownership/assignee transactions; proposed role-matrix tests (S05) | Review every relationship/owner write; keep accepted source and test SHA together | Explain that type annotations alone do not enforce runtime authorization |
| Integrity / transmission | Existing manual redirect handling; proposed per-hop scheme/address checks (S01) | Treat downloaded ICS as untrusted input, preserve original fixture provenance | Warn that an imported schedule needs review, particularly timezone/recurrence (S02) |
| Integrity / processing | Proposed strict dates, TZID, INTERVAL, EXDATE and escape handling (S02) | Convert expected failures only when real fixes pass regression fixtures | Demonstrate DST and recurrence examples; show why normalized invalid dates mislead |
| Availability / storage | Proposed atomic shared quota documents and retention/expiry handling (S03) | Review quota write contention/cost and expiry cleanup; retain deny-all access | Explain that counters must be shared across instances and not log prompts |
| Availability / transmission | Existing fetch/SDK timeouts; proposed streamed byte cap and overall budget (S06) | Document maximum import size/redirect budget and provider quotas | Teach actionable retry limits and local advisor fallback |
| Availability / processing | Existing expansion horizons; proposed early global work bound (S06) | Regress large synthetic feeds; review CPU/memory budgets and failure paths | Explain why final output slicing is not a processing limit |

## S01 — Calendar URL destination enforcement

- **Component / classification:** `src/app/(frontend)/actions.ts:275–351`;
  observed incomplete address filtering and a DNS-check/connection gap;
  exploitation is a potential risk, not demonstrated against deployment.
- **Cube:** confidentiality/integrity/availability, mainly transmission and
  processing; technology (address parser and bound lookup), practices (egress
  policy/review), education (safe feed links and SSRF threat model).
- **Existing safeguards:** sign-in before fetch (`363–365`); HTTP(S) initial
  protocol check (`308`); localhost/`.local` and several private ranges denied;
  all resolved addresses checked; manual redirects, four-request bound,
  20-second fetch signal; HTML rejection and nominal 5 MB checks.
- **Observed gap:** `isPrivateAddress` is a partial prefix/regex denylist. It
  omits unspecified/reserved destinations and IPv4-mapped IPv6 forms, while
  `fc`/`fd` string checks are not family-aware. `lookup()` (`316`) and `fetch()`
  (`320`) are independent resolutions; no validated address is bound to the
  connection. Redirect destinations repeat DNS checks but the protocol check
  is outside the loop, so scheme policy is not consistently applied. Some
  inputs may merely fail in the runtime; do not claim every form is reachable.
- **Local corroboration:** [pure-helper characterization](evidence/10-address-helper-characterization.txt)
  executes only the existing helper in an isolated VM, with no DNS/network calls.
  It rejects ordinary loopback/private examples but returns `false` for
  unspecified and IPv4-mapped private examples. This proves a classification
  gap in that helper, not a successful request or deployment exploit.
- **Consequences / severity:** **High potential impact**, conditional on server
  egress and target behavior: authenticated users could induce unintended
  internal requests, consume resources or import internal calendar-like data.
  Credential theft or arbitrary internal response exfiltration is not proven.
- **Mitigation / priority:** **P1, S3-05**. Use vetted IP parsing/public-unicast
  classification for both families, normalize mapped forms, reject credentials
  and unsupported schemes at every hop, and bind the connection to validated
  answers while preserving TLS hostname validation. Restrict egress at the
  platform where available; document residual exposure.
- **Status / verification:** source review only; no new application fix.
  Proposed mock DNS/transport tests cover private/reserved/mixed answers,
  DNS changes, redirects to disallowed schemes/hosts, redirect exhaustion,
  credentials, IPv4/IPv6 and legitimate synthetic feed success. No network
  probes to private hosts or live production endpoints.

The recommended DNS/redirect controls follow [OWASP's SSRF prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
Signal's concrete gaps above are inferences from the cited source, not claims
that OWASP tested this application.

## S02 — Imported calendar integrity

- **Component / classification:** `src/lib/ics.ts:30–61,120–156,179–187`;
  **confirmed local defects**, reproduced by five expected-failure assertions
  in `src/lib/ics.test.ts:258–300` during the current baseline run.
- **Cube:** integrity in processing and storage (incorrect parsed events are
  later persisted), also transmission of untrusted ICS; technology (correct
  parsing), practices (fixture-based review), education (timezone/date warnings).
- **Existing safeguards:** unsupported date syntax and missing title/start
  skipped; cancelled events skipped; basic unfolding/escaping; duration fallback;
  series count/horizon and returned-event caps; exact UTC fixtures.
- **Observed gap:** `parseDate` ignores `params.TZID`, interprets floating times
  using host timezone, and JavaScript constructors normalize impossible dates.
  RRULE expansion ignores INTERVAL and EXDATE. Sequential text replacement
  misdecodes a literal escaped backslash followed by `n`. Raw properties retain
  only the last value for a repeated key, which must be considered when adding
  multiple EXDATE lines. Current UTC tests do not establish DST correctness.
- **Consequences / severity:** **Medium**, with high individual deadline impact:
  shifted exam times, unwanted recurring events, distorted descriptions and
  invalid imported deadlines can mislead planning and persist into task scores.
  An attacker is not required; ordinary legitimate feeds trigger these defects.
- **Mitigation / priority:** **P1, S3-07/08**. Define supported RFC 5545 behavior,
  use robust timezone/date handling, honor recurrence interval/exclusions and
  decode escapes once. Reject or clearly warn on unsupported constructs rather
  than silently assigning false meaning. Avoid an unnecessary parser rewrite;
  assess a maintained parser only if the focused fix becomes more complex.
- **Status / verification:** unresolved. Convert each `it.fails` to an ordinary
  passing assertion only after fixing its behavior; add DST/multiple-timezone,
  weekly BYDAY+INTERVAL, multiple EXDATE, COUNT, invalid date and cap cases.
  Prove synthetic import-to-Firestore dates remain correct after reload.

Use the calendar semantics in [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545)
as the primary reference for DATE-TIME/TZID, TEXT escaping, recurrence and EXDATE.

## S03 — Advisor budget is per process

- **Component / classification:** `src/app/(frontend)/advisor-actions.ts:3–45`;
  observed per-process limitation; **conditional availability/cost risk** in a
  deployment with multiple instances, restarts or cold starts.
- **Cube:** availability in processing/transmission; storage of shared quota
  state; technology (atomic limiter), practices (operator quota/budget policy),
  education (clarify process-local versus global limits).
- **Existing safeguards:** authenticated user; independent input validation;
  ten requests per user/minute/process, bounded 1,000-user map, expiry cleanup;
  adapter response/token/time limits and no automatic retries; local fallback.
  The limitation is already accurately disclosed in `docs/gemini-setup.md`.
- **Consequences / severity:** **Medium**, deployment-dependent. The same user
  can receive a fresh budget on another instance/restart; cumulative calls may
  exceed the intended limit and exhaust provider quota or increase cost. The
  actual number of deployment instances/provider quota is unknown.
- **Mitigation / priority:** **P1, S3-11**. Atomic shared per-user counters in
  existing Firestore (or an approved platform limiter); expiry/retention policy;
  fail safely on counter errors. Record provider project quotas as separate
  operator evidence, not a guarantee that all billing is capped.
- **Status / verification:** no shared counter implemented in Stage 1. Test two
  independent action instances concurrently against a shared local/emulator
  store, window rollover, restart and failed-store fallback with SDK mocked.

## S04 — Voluntary sensitive prompts cross the Google boundary

- **Component / classification:** `src/lib/gemini.ts:7,29–65`,
  `src/lib/advisor-chat.ts:36–92`, `src/app/(frontend)/signal-app.tsx:1300,1338–1350,1523–1527`;
  **potential privacy risk with meaningful existing safeguards**, not evidence
  of automatic data leakage or an absent disclosure.
- **Cube:** confidentiality in transmission/processing and potential external
  storage; technology (minimal payload/history), practices (provider/tier and
  retention review), education (specific sensitive-data examples/local mode).
- **Existing safeguards:** UI explicitly says Google processes submitted
  prompts/recent conversation, stored records are not attached, and advice is
  not saved. Only allowlisted text/history is sent; no tools/database reads in
  the adapter; server-only API key, bounded context, sanitized provider errors,
  plain-text responses, Clear chat and local commands. Tests mock Google.
- **Residual concern:** users can still voluntarily paste passwords, identifiers,
  private feed links or personal details. Input size validation is not sensitive
  data filtering. Actual provider billing tier, retention configuration and team
  policy were not inspected; the UI notice does not establish those settings.
- **Consequences / severity:** **Medium potential privacy impact**, dependent on
  what is submitted and provider configuration. Do not claim a breach, specific
  retention period or training use for this project without evidence.
- **Mitigation / priority:** **P2, S3-12**. Keep the existing disclosure and
  local-only alternative; add concrete sensitive-data warnings before send.
  Team confirms applicable provider handling and documented safe-use practices;
  optional client redaction must never be represented as complete protection.
- **Status / verification:** core controls present; residual risk open. Mocked
  payload-capture tests ensure only submitted turns leave the boundary, clearing
  history prevents resend, and stored/local results never enter payloads. Human
  UI review and operator data-policy confirmation remain pending.

Provider handling must be assessed against [Google's current Gemini API terms](https://aistudio.google.com/docs/terms),
which distinguish service categories; the application's actual category remains
unverified. This is a technical data-flow review, not a legal compliance finding.

## S05 — Authentication and Firestore ownership assurance

- **Component / classification:** `src/lib/app-auth.ts:49–88,94–132`,
  `src/lib/app-data.ts:118–155,234–240,413–469`,
  `src/lib/team-deliverables.ts:328–352,446–501,602–628,679–709,751–779`,
  `src/app/(frontend)/team-actions.ts:31–116,136–150`, `firestore.rules:3–6`;
  **adequately mitigated in reviewed source paths, incomplete verification**.
  No confirmed ownership bypass was found; Admin bypass of client rules is
  intended architecture, not itself a vulnerability.
- **Cube:** confidentiality/integrity across storage, transmission and
  processing; technology (revocation/owner/role checks), practices (centralized
  authorization and least privilege), education (Admin SDK trust boundary).
- **Existing safeguards:** revoked-token/session checks; httpOnly, SameSite=Lax,
  production Secure cookie; profile UID mismatch rejection; fixed signup role;
  owner-scoped personal queries/writes; course eligibility; team membership and
  owner/assignee checks; same-project parent-chain/cycle/depth checks; deadline
  checks inside transactions; direct client Firestore/Storage denied.
- **Consequences / severity:** **Low current assurance finding**; a future
  regression could have High cross-user privacy/integrity impact because Admin
  SDK access is privileged. Current emulator tests prove only a narrow owner
  matrix and Firebase primitives, not team authorization or browser rules.
- **Mitigation / priority:** **P1 verification, S3-09/10**. Add the complete role
  matrix, cross-project parent/assignee and foreign record tests before modifying
  repositories. Retain centralized checks and fixed owner fields. Review cloud
  IAM/rule deployment separately; do not loosen rules to make tests pass.
- **Status / verification:** existing normal and three emulator tests passed.
  New team/rules/session-negative coverage and restart acceptance are backlog
  items; the source-level adequacy conclusion is provisional and scoped.

## S06 — Calendar import resource bounds are incomplete

- **Component / classification:** `src/app/(frontend)/actions.ts:293–295,312–343`,
  `src/lib/ics.ts:127–145,159–190`; **observed resource-control weakness**,
  deployment impact unmeasured. Related to S01 but independent of destination.
- **Cube:** availability in transmission/processing; technology (stream/work
  bounds), practices (resource budgets/negative fixtures), education (safe
  retry and import size limits).
- **Existing safeguards:** file-size precheck, nominal response-length checks,
  per-fetch timeout, redirect-count cap, per-series count/horizon and final
  return cap. Authentication reduces anonymous abuse.
- **Observed gap:** missing/false Content-Length permits `response.text()` to
  buffer a large body before rejection; JavaScript string length is not byte
  length. DNS resolution lacks an overall request deadline. `events.slice(0,
  1000)` runs after all raw events/recurrences have accumulated, so the output
  cap does not bound intermediate processing or memory. Many VEVENTs amplify
  work even within the nominal file limit.
- **Consequences / severity:** **Medium**, depending on runtime resource caps
  and authenticated request volume: memory/CPU pressure, slow imports and
  degraded service for other users. No denial of service was attempted.
- **Mitigation / priority:** **P1, S3-06**, after parser ownership handoff. Enforce
  actual streamed bytes, cancel over-limit bodies, bound total request/DNS time,
  and stop expansion at an early global budget with useful user feedback.
- **Status / verification:** not fixed. Mock chunked oversized/multibyte streams
  and DNS timeout; use bounded synthetic recurring feeds and assert cancellation,
  early stopping and a controlled error. Never load-test production.

## Prioritized disposition

| Priority | Finding | Planned task | Current disposition |
| --- | --- | --- | --- |
| P1 | S01 destination/DNS enforcement | S3-05 | Observed source gaps; fix and locally verify |
| P1 | S02 parser integrity | S3-07/08 | Five current expected failures; fix and regress |
| P1 | S05 ownership assurance | S3-09/10 | Safeguards present; prove broader role matrix |
| P1 | S03 shared advisor budget | S3-11 | Local limiter present; shared enforcement pending |
| P1 | S06 resource bounds | S3-06 | Partial limits present; streaming/early work bound pending |
| P2 | S04 voluntary sensitive text | S3-12 | Disclosure/minimization present; improve warning/policy evidence |

All mitigation tasks are unassigned and not started. No team risk acceptance,
deployment topology, IAM approval or provider policy decision has been invented.
S3-17 must record final residual risks with real human decisions and PR/test
links. Source findings are AI-assisted engineering analysis pending team review.
