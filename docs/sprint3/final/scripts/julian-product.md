# Julian — individual Product recording script

Recording A, **0:00–1:35 (95 seconds)**. Proposed role, subject to team confirmation.
Meaningful feature segment: student workspace, calendar import, duplicate feedback
and second-account isolation. This is narration to use **after actual successful
rehearsal**, not evidence that a demo has succeeded or that Julian wrote the feature.

## Before recording

Use `sprint3/final-delivery` in an approved Make/local-emulator runtime; restore
platform context through its operator, never dummy values. Follow the
[full setup guide](../../demonstration-guide.md) and
[manual checklist](../manual-acceptance-checklist.md). Generate fresh fixtures:

```sh
node scripts/generate-sprint3-demo.mjs --output /private/tmp/signal-sprint3-demo
```

Prepare synthetic primary/secondary accounts, entering credentials off camera.
Primary workspace must be in a known initial state. Know where Calendar → Smart
Import, Courses and the new task are visible. Confirm actual SHA and data mode.
If the runtime or expected results fail, save the real result and resolve the gate;
do not record the following success claims as though they occurred.

## Screen cues and spoken script

**0:00–0:15 — show workspace and actual SHA/data mode.**
“Signal brings a student's deadlines, study time and team work into one workspace.
We are using synthetic accounts and local Firebase emulators.”

**0:15–0:50 — upload `course.ics`; inspect Calendar, linked task and course.**
“I will import this sample calendar and inspect the result rather than just a
success message. Here are the deadline, linked task and detected ITSC 3155 course.”

**0:50–1:10 — upload the same file again; read actual count feedback.**
“I will upload the same file again: the expected result is no new records and one
duplicate.”

**1:10–1:25 — show prepared second account's separate workspace, then return.**
“We can also switch to a second student workspace to check that these records do
not appear there. This screen check complements the account-isolation tests; it
does not certify our cloud configuration.”

**1:25–1:35 — hand screen to Sai.**
“Sai, how does that course carry into a task a student creates themselves?”

## Evidence and recording check

Acceptance A04/A06, C01/C05/C07/C11; `app-data.test.ts`, course-linking tests and
[final results](../verification.md). Those automated assertions are supporting
evidence, not a completed browser demonstration. Record your actual result,
time/zone/SHA and reviewer separately. Keep account passwords/private URLs off
screen. Say only outcomes visible in the actual recording. Your segment is one
part of the required five-person 5–10 minute [Product script](recording-a-product.md).
