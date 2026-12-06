# Recording A — Product demonstration (target 8:30)

**Status: proposed script, not a completed demonstration.** All assignments are
subject to team confirmation. They confer no implementation credit. Five members
have substantive screen/control segments. Required final length: **5–10 minutes**.
Use the [setup/fixture/troubleshooting guide](../../demonstration-guide.md) and
[manual checklist](../manual-acceptance-checklist.md); current branch is
`sprint3/final-delivery`. Keep reference-clock fixture checks distinct from live UI.

Before recording, restore approved Make context, confirm local emulators and
synthetic users, rehearse all steps, retain data through a real app restart, and
verify the conflict fixture is eligible under the **actual** clock. Prepare login
off camera. Product recording stays blocked if runtime/preflight fails. Expected
visible outcomes below are conditional until observed. Use the current list/form
interface; do not advertise a grid, drag/drop, persistent goal checks, arbitrary
AI execution, live Gemini success or full syllabus preview-table workflow.

## 0:00–1:35 — Julian: student workspace, import and duplicate safety (95 seconds)

**Screen:** signed-in synthetic workspace → Calendar/Smart Import → Courses;
second synthetic account in a separate prepared browser profile. First account
begins with a known empty synthetic course/import state. **Evidence:** acceptance
A04/A06, C01/C05/C07/C11; parser and emulator tests; [individual script](julian-product.md).

**Actions and pacing:** 0:00–0:15 identify Signal, SHA and emulator/synthetic mode;
0:15–0:50 upload fresh `course.ics` and show resulting task/event/course;
0:50–1:10 reimport and read actual count/duplicate feedback;
1:10–1:25 show the second student's separate workspace and return;
1:25–1:35 ask Sai about course selection.

**Suggested narration, after successful rehearsal:**
“Signal brings a student's deadlines, study time and team work into one workspace.
We are using synthetic accounts and local Firebase emulators. I will import this
sample calendar and inspect the result rather than just a success message. Here
are the deadline, linked task and detected ITSC 3155 course. I will upload the same
file again: the expected result is no new records and one duplicate. We can also
switch to a second student workspace to check that these records do not appear
there. This screen check complements the account-isolation tests; it does not
certify our cloud configuration. Sai, how does that course carry into a task a
student creates themselves?”

**Transition:** Sai answers while opening Quick Add. If counts/isolation differ,
stop, save actual result and investigate; do not read the success lines unchanged.

## 1:35–3:15 — Sai: Quick Add, priority explanation and approval (100 seconds)

**Screen:** Quick Add/Courses, score explanation, Advisor **Local** mode.
**Evidence:** C09, T01–T03, G03/G05; `signal-course.test.tsx`, advisor interaction
assertions and course-linked emulator creation. Confirm one supported Local
command and its exact syntax during rehearsal; do not guess commands on camera.

**Actions:** 1:35–2:05 select ITSC 3155 and create one-hour synthetic task;
2:05–2:25 show saved course/finite score components;
2:25–2:55 read privacy notice, prepare Local mutation and Cancel once;
2:55–3:15 prepare again, Approve, inspect actual saved record and hand off.

**Suggested narration:**
“The detected course is also available when I add a task manually. Selecting it
uses the saved course information, including its level, instead of trusting an
arbitrary submitted level. Here is the resulting task and its score explanation;
this shows creation-time scoring, not proof of continuous reweighting. The advisor
also separates advice from local changes. We warn against sending sensitive text.
This example uses Local mode. Previewing the change does not save it, and cancelling
leaves the workspace unchanged. Only a fresh approval applies the proposed change.
We are not demonstrating a live Gemini call. Tyler, what will we review before
saving an exam plan?”

**Transition:** Tyler opens the exam configuration. Verify no-save and applied
counts by inspecting records, not solely by describing a button.

## 3:15–5:00 — Tyler: exam configuration, goals and replacement consent (105 seconds)

**Screen:** exam expandable form → preview → Calendar upcoming list.
**Evidence:** E02/E04/E05, `workflow-planner.test.ts`, exam DOM and atomic-replacement
emulator assertions. Use manifest name/date, UTC, two hours/day, three topics.

**Actions:** 3:15–3:40 enter fields; 3:40–4:00 preview chronological/topic goals;
4:00–4:25 approve/save and inspect study/mock blocks/expand goals;
4:25–4:50 preview same-plan replacement, then edit a field to clear stale preview
and consent; 4:50–5:00 transition. Do not overwrite needed data during consent demo.

**Suggested narration:**
“We configure the exam name, date, daily hours and topics, then inspect a preview.
For this supported input the plan has ten active study days and two mock-review
days. The goals show which topic to review. Saving requires approval; the resulting
blocks appear in our current calendar list. We should not describe this form as
the original requested modal or the list as a weekly grid. Regenerating an existing
plan asks before replacement. If I edit the input, the old preview and replacement
consent must disappear so I cannot approve a stale plan. Goal text persists, while
checkbox progress currently does not. Chris, what happens if a flexible block
conflicts with a fixed appointment?”

**Transition:** Chris shows the eligible conflict fixture. Timing and exam design
interpretations remain disclosed in the acceptance matrix.

## 5:00–6:40 — Chris: conflict-aware move and Undo (100 seconds)

**Screen:** newly generated exam plan from Tyler → Calendar → `conflict.ics`
import → conflict alert on the explicitly flexible app block → Auto-reschedule/Undo.
**Evidence:** R01/R03/R04/R06/R08, real emulator reschedule/undo tests and Stage 3
allocated-task collision correction. Check manifest readiness, local/UTC display
conversion and other existing allocations before recording.

**Actions:** 5:00–5:20 import fixed review/medical commitments, show that their
titles do not enable movement, then select the overlapping new app exam block;
5:20–5:50 auto-reschedule and read actual old/new slots;
5:50–6:15 confirm fixed appointment unchanged, show Undo and restore;
6:15–6:30 explain current-week/noon/space requirements; 6:30–6:40 hand off.

**Suggested narration:**
“The imported review and appointment are fixed, regardless of their titles.
The new app-generated exam block is explicitly flexible, so its alert offers a move. Auto-reschedule looks for the earliest complete opening later in the
current week and includes time already allocated to tasks. Here are the actual
old and new times, and both imported commitments have stayed in place. Undo restores
the original block once, so it can also restore the original conflict. The action
requires an eligible before-noon conflict and enough remaining space. If there is
no full opening, it returns advice rather than moving a fixed deadline. We are
using detected overlap and buttons; drag-and-drop remains outstanding. Cos, how
does a team review freeze constrain a deliverable?”

**Transition:** Cos opens Team Deliverables. Ineligible clock/no-slot rejection is
an honest result, not permission to alter guards or claim the planned successful move.

## 6:40–8:30 — Cos: discovery, assignment and team freeze (110 seconds)

**Screen:** owner Team Deliverables; separate newly registered exact-username user
and member browser profile prepared off camera. **Evidence:** D02/D03/D06–D08;
team repository role/deadline emulator assertions. Usernames are synthetic;
initial discovery target has not yet visited the Team page.

**Actions:** 6:40–7:05 create project with manifest final deadline and discover/add
exact username; 7:05–7:35 create/edit subtask with assignee/description and valid
freeze deadline; 7:35–8:00 enter clearly later deadline, show actual warning/rejection;
8:00–8:20 show allowed assignee status and owner-only edit boundary;
8:20–8:30 close with truthful limits. One extra minute for setup can be trimmed
from earlier click pauses; the final recording must stay below ten minutes.

**Suggested narration:**
“A project has a final deadline, and its internal review freeze is seventy-two
hours earlier. I can find this newly registered synthetic teammate by exact
username, add them and allocate a sub-deliverable. The assignee, description and
deadline should persist. A deadline at the freeze boundary is allowed; a later
one must be flagged and rejected. The member's status view separates permitted
updates from owner-only project changes. Legacy name searches need directory
enrollment, so exact discovery is the path we are showing. This walkthrough uses
local synthetic data. Original design gaps, live provider behavior and production
assurance remain documented rather than claimed complete. Our separate process
recording explains the tests, security decisions and next steps.”

## Capture and final checks

Capture actual SHA/data mode once, keep text legible, avoid keys/feed URLs and
crop credential entry. Preserve an uninterrupted meaningful role for every member;
verify final duration 5–10 minutes. After real rehearsal, record results in a new
manual evidence artifact with dates/reviewer and update acceptance statuses only
where supported. This script and automated fixtures are not proof the recording
has occurred. Use the guide's troubleshooting table when results differ.
