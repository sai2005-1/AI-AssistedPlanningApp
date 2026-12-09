# Stage 1 baseline verification

Observed December 4, 2026, America/New_York. Audited source:
`9dba86d07e956d5b8f11a1e4bde4b1337fc0e79d`, initially `main`, clean tree.
Created `sprint3/planning-and-security-audit` at that HEAD. No application,
configuration, environment, schema, dependency or historical Sprint 2 file
changes were made. Stage 1 work is local and not yet a student contribution
commit or PR. No external production endpoints were security-tested.

## Commands actually executed

Normal checks began at 22:18 UTC (17:18 EST). Installed Node was `24.21.0`,
pnpm `10.34.3`, Java `21.0.8`. `.mise.toml` requests Node `24.15.0`; this
environment mismatch is recorded, not silently corrected. No install occurred.

| Command | Exit | Current observed result | Output |
| --- | --- | --- | --- |
| `pnpm test` | 0 | 9 files passed, 2 skipped; 220 passed, 5 expected fail, 3 skipped (228 total) | [01](evidence/01-test.txt) |
| `pnpm lint` | 0 | ESLint zero-warning gate passed | [02](evidence/02-lint.txt) |
| `pnpm format:check` | 0 | Configured formatting paths passed | [03](evidence/03-format.txt) |
| `pnpm test:isolation` | 0 | 11 dedicated test files; no detected embedded tests | [04](evidence/04-isolation.txt) |
| `pnpm exec tsc --noEmit --incremental false` | 0 | Typecheck passed | [05](evidence/05-typecheck.txt) |
| `git diff --check` | 0 | Initial tracked diff whitespace passed | [06](evidence/06-diff.txt) |
| `CI=1 FIREBASE_PROJECT_ID=demo-signal pnpm test:firebase` (sandbox) | 1 | Localhost listen/configstore EPERM blocked emulator startup | [07](evidence/07-firebase.txt) |
| Same emulator command, approved outside sandbox | 0 | 3 passed across 2 files; Auth + Firestore emulators shut down normally | [08](evidence/08-firebase-retry.txt) |

The successful emulator run began at 22:25 UTC and completed at approximately
22:25:34 UTC. It used the CLI's explicit `demo-signal` project and local emulator
endpoints, synthetic accounts, mocked `server-only`, and cleanup in existing
tests. No cloud Firebase or paid Gemini calls were made. Output includes
metadata lookup warnings; they did not fail the tests. Full local stdout/stderr
is retained with home/repo paths generalized. No environment values were read
or copied into evidence. See [machine-readable results](evidence/baseline-results.json).

The historical Sprint 2 count is reproduced by this new run, rather than adopted
as current proof. Five `it.fails` cases at `src/lib/ics.test.ts:258–300` still
execute failing assertions: escaped backslash, TZID, INTERVAL, EXDATE and invalid
dates. A green test exit therefore does not mean those features work. UTC is
forced in `vitest.config.ts:5`; host-timezone/DST portability remains unproved.
The three skipped normal-suite cases are the same three emulator cases later
run successfully; they are not additional unique tests.

## Repository audit and source-versus-runtime baseline

The audit inventoried all 107 tracked paths with `git ls-files`, inspected the
application boundaries, all 11 test-suite scopes, scripts/configuration, README,
Sprint 2 tracker/instructions/evidence, Gemini/Firestore setup, and UML sources.
Managed/generated artifacts and lockfiles were inventoried, not regenerated;
this is not a dependency supply-chain audit. `.env.local` was not opened.

| Area | Present in current source | What this run establishes / does not establish |
| --- | --- | --- |
| Architecture | Next 16.4.6, React 19, Tailwind 4; `src/payload.config.ts` uses `buildFigmaConfig`, registers only Admins | Typecheck passed. No platform build, bootstrap or production route-table proof |
| App auth | Firebase web SDK, token-to-server-session exchange, revocation checks and Firestore profile mapping in `app-auth.ts`; auth actions and auth screen | Emulator proves Firebase account/token/session primitives. Advisor auth tests mock Firebase I/O; full browser signup/session/revocation acceptance remains pending |
| Personal data | `app-data.ts`, `firestore-models.ts`: owner-scoped courses/tasks/events, scoring, workflow saves, import deduplication/completion synchronization | Emulator proves sequential import deduplication, task sync, one foreign event-write rejection, owner isolation, course CRUD and linked-course deletion protection; not exhaustive concurrent behavior |
| Calendar import | Authenticated file/URL action, `.ics` parser and task inference | Parser/classification tests ran. URL fetch security has no dedicated existing suite; no real URL was fetched in this audit |
| Gemini advisor | Server-only SDK adapter, validation, timeouts, bounded replies/history, process limiter, plain-text UI, explicit local-command approval | Mocked SDK/action/auth/UI suites pass. No real provider quota, availability, billing, retention policy or production configuration verified |
| Team deliverables (#4) | Directory, projects, members, hierarchy, owner-only details, assignee status and 72-hour freeze checks; assignee lanes in UI | Deadline helper suite passes. No existing repository-level team emulator suite; team persistence, transactions and role matrix need S3-09/10 |
| User stories | README's syllabus, exam, reschedule and team scenarios have related source paths | `workflow-planner.ts` produces deterministic plans; does not establish full Issue #2 topic/micro-review acceptance or #3 noon/collision/undo contract |
| Frontend | Authenticated root page, dashboard/calendar/course/advisor/team views and theme settings | Typecheck and mocked interaction tests pass; no new authenticated browser, visual/Figma or production acceptance run |
| Operations | Firebase mode guards, deny-all client rules, indexes, emulator-only seed guard, Make lifecycle files, custom image loader | Existing tests cover a narrow repository path; rule deployment, IAM and cloud persistence remain unverified. No seeding performed |

Frontend evidence is narrower than the broad claims in `testing-report.md`.
That report and Issue #27 are historical tester observations without an exact
tested SHA. `docs/sprint2/ics-import-manual-test-2026-11-15.md` explicitly lacks
committed screenshots/fixtures and full restart/cloud proof. Preserve these
reports but do not promote them to current verified acceptance.

## GitHub and documentation discrepancies

The connected GitHub app returned nine open Issues: #2, #3, #4, #9, #18, #19,
#25, #26 and #27. #4 has unchecked team acceptance criteria. #19 is a practical
import/course follow-up. #25 remains assigned to `MichealNotAfton`. #26 is a
Sprint 2 contribution-evidence gap; it does not prove any Sprint 3 contribution.
The retrieved 11 PRs are all merged; none is open in that response. Relevant
history includes #13/#14 tests, #16/#20/#21/#22 Firebase migration, #17 Gemini,
#24 themes and #28 manual ICS evidence. Exact URLs/states and nine remote branch
names are retained in [GitHub snapshot](evidence/github-snapshot.json).
Local remote-tracking refs matched main at audited HEAD, but no fetch was run;
the remote main SHA was not independently re-resolved in this audit.

Project board access was unavailable: no Projects operation is exposed by the
connector, `gh` is not installed, and a read of the public `/projects` URL failed.
No board column/status, sprint dates, owner assignment or burndown was inferred.
S3-04 must obtain the board URL/access and synchronize actual Issues/columns.
No new remote Issues were created; the local backlog is ready to transfer.

Sprint 2 `progress.json` still audits `8dd2e0f` and describes personal data in
Payload. Current app data uses Firebase and the managed config registers Admins
only. Old collection files and generated type names still exist on disk but are
not registered. `docs/ai-design-review.md` also inaccurately says some of these
files no longer exist, and the UML class/sequence sources still contain Payload
app IDs/auth. Treat all as historical/stale descriptions, not instructions to
undo the Firebase migration. Reconciliation is planned under S3-17.

## Limits and follow-up

`figma` and `gh` executables are absent. The mandatory `payload-framework` skill
was not in the session catalog or found under local Codex/agent skill paths.
No Payload changes required it during Stage 1; obtain it before related work.
No build, Make deployment verification, publication, cloud test, restart
persistence, current browser test or production image inspection is claimed.
Missing platform context must never be fixed with dummy secrets or config
rewrites. S3-21 retains the production delivery gate for future frontend work.

No substantive fixes were made to improve baseline results. Stage 1 tracker
validation, documentation consistency and final whitespace/script checks are
recorded separately in `evidence/09-stage1-validation.txt`; they validate these
planning artifacts, not the application's production readiness.
