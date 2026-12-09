# Stage 4 named recording scripts

The user supplied Julian, Sai, Tyler, Chris and Cos. Proposed named roles are in
[Product recording A](final/scripts/recording-a-product.md) and
[Team process recording B](final/scripts/recording-b-team-process.md), with
[Julian's individual files](final/README.md#recordings--scripts-prepared-videos-not-recorded).
All roles require team confirmation and imply no implementation credit.
Use current branch `sprint3/final-delivery`. The historical Stage 3 setup,
fixture and troubleshooting instructions below remain relevant; no successful
manual demonstration or recording is claimed. Runtime preflight remains required.

---

# Reproducible five-person demonstration and recording guide

Prepared for Stage 3 on December 5, 2026. **Guide/fixture generation is tested;
manual product demonstration and recordings have not been performed.**
The current environment has no connected browser, no responding local preview and
no Figma CLI; build stops before compilation on unavailable platform context.
Do not begin the product recording until the runtime preflight below passes.
See [acceptance matrix](acceptance-matrix.md) and [review](stage3-review.md).

## Recording requirements and participation

The assignment requires **two separate recordings**:

1. Product demonstration: **5–10 minutes**; proposed plan below is **8:30**.
2. Team process and dynamic presentation: **7–10 minutes**; proposed plan is **8:45**.

Slots A–E are meaningful speaking/control opportunities for five people in both
recordings. They are **unassigned proposals subject to team confirmation**;
no person's work, authorship, attendance or contribution is asserted. Confirm
names and responsibilities before recording. Each person should explain an
outcome, operate a feature/artifact, and handle a handoff/question. Merely reading
an introduction does not substitute for substantive participation.

## Local setup and preflight

1. Use the local `sprint3/integration-and-verification` branch and the reviewed
   source/evidence commit. Do not push, merge, deploy, publish or change account
   permissions as part of this rehearsal. Save unrelated work first.
2. Follow `.mise.toml` for the installed toolchain (Node 24.15.0/pnpm as declared)
   and provide Java for Firebase emulators. Verification used compatible installed
   Node 24.21.0; no toolchain installation or dependency upgrade was performed.
   In a fresh checkout, `pnpm install --frozen-lockfile` is the dependency command.
3. A working app needs the **existing Figma/Make lifecycle context** as well as
   Firebase. Use the connected preview/dev server when it is already running.
   The package's local entry point is `pnpm dev:emulator`; use it only in an
   approved local runtime when no managed server is running. Its Firebase project
   is `demo-signal`, and the server must respect `$PORT`/the platform default.
   This command is not a workaround for missing Figma platform configuration.
4. Never set dummy `FIGMA_EID`/Payload secrets, initialize a replacement backend,
   weaken rules, or paste keys into chat/docs. If the environment-ID error remains,
   restore the approved Make connection/lifecycle with the operator. The product
   recording remains blocked until it works; tests do not replace the recording.
5. Confirm the app is connected to **local emulators**, not cloud/production data,
   before creating any demonstration account or record. Required local services:
   Auth (9099), Firestore (8080), and Storage (9199) for the existing dev command.
   Do not run `pnpm dev:cloud` or seed a production project for this rehearsal.
6. Run the current verification commands and retain their real outputs:

   ```sh
   pnpm test
   CI=1 FIREBASE_PROJECT_ID=demo-signal pnpm test:firebase
   pnpm lint
   pnpm format:check
   pnpm test:isolation
   pnpm exec tsc --noEmit --incremental false
   git diff --check
   node scripts/validate-sprint3-progress.mjs
   ```

   These emulators run synthetic tests and shut down afterwards. Start the approved
   app/emulator runtime separately for UI rehearsal; never race two emulator suites
   on the same ports. No live Google API call is needed or authorized here.
7. Create five synthetic student accounts through the real UI after emulator mode
   is confirmed. Use generated `@example.test` addresses/usernames and privately
   chosen emulator-only passwords. Do not reuse real credentials. Prepare login
   off camera; crop/blur credential entry even for synthetic accounts. The primary
   workspace can stay signed in while presenters hand over screen control.
8. Check Calendar, Courses, Quick Add, Advisor, exam form, Time view and Team
   Deliverables. Reload the browser and separately restart the app while retaining
   the same emulator data. Record the actual observed results. This restart check
   is **pending**, not established by repository reload tests.
9. Check the owner/end-time calendar index in the appropriate authorized runtime.
   Its definition is in `firestore.indexes.json`. Emulator success does not prove
   a deployed index exists. Do not deploy an index during this Stage 3 task.
10. Confirm both video durations, all five participants, visible text size, audio
    and screen-control handoffs. Capture the actual SHA and runtime mode before
    rehearsal. Do not show `.env.local`, API credentials, real feed URLs or student
    data. No Figma screenshots have been fabricated or captured by this agent.

## Generate the synthetic data files

Run locally, without Firebase/provider access:

```sh
node scripts/generate-sprint3-demo.mjs --output /private/tmp/signal-sprint3-demo
```

On another OS use its writable temporary directory. The script writes only four
local files and never contacts a backend:

| File | Purpose | Expected result after a real, successful UI import |
| --- | --- | --- |
| `course.ics` | One clear ITSC 3155 assignment | One event, one priority task, one detected course; reimport creates zero and reports one duplicate. |
| `ambiguous.ics` | One unlabelled homework deadline | First add MATH 1241 / Synthetic Calculus / level 1000 in Courses, then explicitly select it for unrecognized events before importing; new task/event link to that course. |
| `conflict.ics` | Two fixed imported review/medical commitments at 09:00–10:00 UTC, two days after the reference date | Imported events stay fixed despite the review title. Generate the manifest exam plan in Signal first: its explicitly flexible first block is 08:00–10:00 on the same day. Move only that app block, normally to 10:00–12:00, then Undo. Recheck actual current-week/noon eligibility. |
| `manifest.json` | Five unassigned personas, exam/team input, expected counts/times and clock readiness | Read it before rehearsal; it explicitly says manual demonstration is not run and contains no passwords. |

Use the default **actual** reference clock for a recording. `--as-of` exists only
for offline fixture checks, for example:

```sh
node scripts/generate-sprint3-demo.mjs --as-of 2027-04-05T08:00:00Z --output /private/tmp/signal-fixture-check
```

That is a labelled synthetic clock, **not** proof that a UI reschedule will work
at today's actual date. Do not change production clocks or bypass guards to make
a recording succeed. The generator flags a conflict fixture outside the current
week as not ready. Rehearse on an eligible day and regenerate; if the real clock
passes noon on the conflict day, show the rejection honestly.

Fixtures and exam configuration use UTC for reproducibility. Imported review/study
labels never confer flexibility; legacy unmarked study blocks remain fixed. A
newly generated exam plan explicitly marks its app-owned study blocks flexible. Calendar text is
rendered in the browser's locale/timezone, so compare the corresponding local time,
not the literal UTC clock label. Other saved allocations can change the earliest
slot. Start from synthetic, known data; do not clear another person's workspace.
The script does not seed or delete database records. Reimports intentionally use
stable IDs to support the duplicate demonstration.

Use the manifest's exam name/date (fourteen days ahead), two hours/day, three
specified topics and UTC zone. Expect **ten active study days plus two mock review
blocks**. Do not claim a day-minus-fourteen kickoff or an exact exam-time-anchored
48-hour contract: those acceptance interpretations remain unresolved. Use the
manifest's project final deadline and freeze boundary; +1ms is a negative boundary
fixture available in automated tests when datetime UI precision cannot enter it.

## Recording 1 — product walkthrough, proposed 8:30

Every expected result below must be observed in rehearsal before presenting it as
operational. Until then the corresponding manual acceptance remains pending.

| Time | Proposed presenter | Interaction and expected visible result |
| --- | --- | --- |
| 0:00–1:35 | Slot A, unassigned | State synthetic/emulator mode and SHA. Show signed-in workspace, import `course.ics`, detected course and linked deadline; reimport and show duplicate/count feedback. Briefly switch to a second account to show isolation, then return. |
| 1:35–3:15 | Slot B, unassigned | In Quick Add select the detected course and save a one-hour task; show its course and finite score components. In Advisor read the sensitive-data warning, use a Local command, cancel once, then Approve and apply. Show no mutation before approval. Do not imply a live Gemini response. |
| 3:15–5:00 | Slot C, unassigned | Expand exam configuration, enter manifest fields and preview. Show chronological topic goals, then approve saving and locate study/mock blocks. Show replacement warning; edit a field and demonstrate approval disappears until re-preview. Avoid destroying a plan needed by later steps. |
| 5:00–6:40 | Slot D, unassigned | Generate the manifest exam plan in Signal first, then import eligible `conflict.ics`; both imported commitments stay fixed. Auto-reschedule only the explicitly flexible first exam block; read old/new times, confirm imported events unchanged, then Undo. If clock/data makes it ineligible, stop this operational claim and record the limitation; use labelled tests separately, not a fake successful UI demo. |
| 6:40–8:30 | Slot E, unassigned | As owner create a synthetic project, find a newly registered exact username before their team-page visit, add them and assign/edit a deliverable. Show freeze warning/rejection and assignee status view; briefly demonstrate that a member cannot edit owner-only details. End with actual limitations/remaining acceptance. |

Suggested handoffs: A asks B how the selected course affects a new task; B asks C
what approval will save; C asks D which events are immutable; D asks E how a team
freeze differs from flexible focus time. These are prompts for real interaction,
not scripted claims that anyone implemented a particular change.

No live Gemini, weekly grid, drag/drop, editable syllabus preview or persistent
micro-review checkbox behavior should be claimed. The current app uses a calendar
list and expandable exam form. If manual preflight fails, do not submit a test-log
screen recording as a completed product demonstration.

## Recording 2 — team process/dynamic presentation, proposed 8:45

| Time | Proposed presenter | Evidence/action and discussion prompt |
| --- | --- | --- |
| 0:00–1:35 | Slot A, unassigned | Show local commit history relative to 9dba86d, current architecture and stage boundaries. Explain why Firebase app records and Payload Admins were preserved. Show actual branch; distinguish AI-assisted commits from human contributions. |
| 1:35–3:20 | Slot B, unassigned | Open the McCumber coverage table and a failing-before/passing-after resource test. Explain technology/practices/education, and the difference between mocked SSRF policy tests and deployed egress assurance. Ask C which concurrent bug a simple happy-path test misses. |
| 3:20–5:00 | Slot C, unassigned | Show course-deletion and task-completion interleaving failures, the transaction corrections and actual emulator rerun. Explain stored-outcome assertions and how test spies are restored. Do not call this a demonstrated authorization exploit. |
| 5:00–6:45 | Slot D, unassigned | Compare acceptance rows marked Automated, Implemented/unverified, Partial and Blocked. Show final test counts and the real build blocker; explain why no row is Manual yet. Ask B what an operator still must verify. |
| 6:45–8:45 | Slot E, unassigned | Show the factual flat burndown/core estimate and unestimated additions, local backlog, missing board/contribution evidence and remaining submission gates. Invite each person to contribute a short **real** reflection and confirm next actions; do not read invented experience or retrospectively assign work. |

Keep the conversation dynamic through questions and shared evidence navigation.
Team members must confirm their actual authorship, reviews and experiences. This
guide does not supply missing five-person contributions, PR approvals, Project
board activity, attendance, risk acceptance or the course AI-use policy.

## Troubleshooting and limitations

| Symptom | Check / action |
| --- | --- |
| `Environment ID could not be resolved` | Wrong/missing Make lifecycle context. Restore approved platform connection; never add dummy EID/secrets or initialize a replacement backend. Recording remains blocked. |
| Preview unavailable/no browser/connection refused | Open approved managed runtime, confirm actual `$PORT` and browser connection with operator. Do not claim preview success from unit tests. |
| Emulator `listen EPERM` | Use an approved outside-sandbox local run. Do not weaken Firebase rules or switch to cloud to bypass it. |
| Ports already occupied | Check for an existing emulator/app; reuse it or stop your own duplicate run with coordination. Do not kill unrelated processes or run overlapping suites. |
| Index error | Review the committed owner/end index with the operator. Emulator tests do not deploy it; no index deployment is authorized by this guide. |
| Duplicate count or saved state differs | Inspect synthetic workspace before retry; reimport is idempotent but an import can partially succeed. Do not erase unrelated data. Legacy associations are not auto-migrated. |
| Course label not recognized | Add the intended course and use explicit fallback for new events. Arbitrary text is not guaranteed to be a valid course code. |
| Cannot find teammate | Use their exact registered username before directory enrollment. Name/prefix search requires enrollment; do not expose private profile/email data. |
| Reschedule rejected | Confirm real current week, before-noon cutoff in saved block zone, genuine overlap and a full remaining slot. Keep fixed events immutable; show rejection/split-session advice honestly. |
| Exam save rejected | Use a valid date at least thirteen days away, valid zone, 0.5–8 hours and at most twenty topic areas. Preview again after edits. Existing same-name/date plans require explicit replacement approval. |
| Gemini unavailable/quota refused | Use Local commands. Shared quota/store failure fails closed; no real provider availability or budget policy is verified in this session. |
| Checks reset after refresh | Goals persist; micro-review checkbox state currently does not. Do not advertise durable checklist progress. |
| Dirty worktree or failing test | Pause recording, preserve work and logs, resolve/review the actual defect. Never edit expected results to conceal it. |

Before final submission, humans must rehearse/record both videos with five real
participants, verify UI/restart behavior, review code/risk decisions, confirm AI
policy/contributions/board evidence and validate the required artifact format.
No recording or manual demonstration was performed. Stage 4 and the targeted
external-review follow-up are documented separately; earlier slot labels are historical.
