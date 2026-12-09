# Recording B — Team process and dynamic presentation (target 8:45)

**Proposed roles, subject to team confirmation; not a record of team activity.**
Required final length: **7–10 minutes**. All five members navigate or interpret
substantive evidence and take part in a handoff/question. Do not describe speaking
roles as implementation ownership. Rehearse artifact navigation before recording.
Use actual local files and hashes, never fabricated PRs, board moves or reviews.

## 0:00–1:35 — Julian: scope, architecture and truthful provenance (95 seconds)

**Screen:** final report/index; `git branch --show-current`; actual
`git log --oneline 9dba86d..HEAD`; contribution worksheet.
**Evidence:** [local history](../../evidence/stage4/local-commits.txt),
[report](../report.md), [individual script](julian-team-process.md).

**Actions:** 0:00–0:25 introduce student problem and staged objectives;
0:25–0:55 show real branch/history and preserved Firebase/Payload boundaries;
0:55–1:20 explain AI assistance and missing five-person contribution mapping;
1:20–1:35 ask Sai why both calendar correctness and confidentiality matter.

**Suggested narration:**
“Signal combines personal scheduling and shared deliverables. Sprint 3 first
established a baseline, then implemented scoped changes, reviewed integration
failures, and consolidated evidence. Our student records remain in Firebase;
Figma-managed Payload Admins remain separate. These are actual local commits
relative to our baseline. We have not pushed, merged or deployed them. Codex
assisted implementation, testing, review and these documents. The same assistant
helped implementation and review, so independent human review still matters.
Commit metadata does not establish five student contributions; each of us must
confirm our own real evidence and reflection. Sai, why does importing a calendar
need more than a parser test?”

**Dynamic handoff:** Sai answers the question with a boundary example rather than
repeating the introduction. No claim of Julian's authorship beyond confirmed facts.

## 1:35–3:20 — Sai: security through McCumber's Cube (105 seconds)

**Screen:** [current security analysis](../security-analysis.md), S01/S06 and Cube
table; Stage 3 parser work-budget regression evidence.
**Evidence:** `calendar-source.test.ts`, `ics.test.ts`,
[review findings V04–V06](../../stage3-review.md).

**Actions:** 1:35–2:05 trace feed transmission → processing → stored deadlines;
2:05–2:40 show Cube technology/practices/education columns;
2:40–3:05 contrast pinned DNS/socket and work limits with deployment assumptions;
3:05–3:20 ask Tyler what happens when validations race with writes.

**Suggested narration:**
“An imported calendar crosses a network boundary, is processed as untrusted input
and becomes stored student work. Confidentiality, integrity and availability apply
at each state. Our Cube table connects technology with operator practices and
student awareness; a test does not prove a policy was adopted. Address checks now
reach the actual connection lookup, redirects repeat policy and streamed bytes
are bounded. Parser tests also charge exclusion-list work before expensive date
conversion. These are local protections. Mocked connections cannot certify cloud
egress or TLS, and the OS resolver cannot itself be cancelled. We retain those
risks and the HTTP-policy decision. Tyler, which bug can survive a validation test
when another operation changes the database?”

**Dynamic handoff:** Tyler identifies one actual race and its stored-state assertion;
no production exploit or complete SSRF prevention claim.

## 3:20–5:00 — Tyler: integration races and meaningful tests (100 seconds)

**Screen:** Stage 3 V02/V03; stored failing-before/passing-after logs and transaction
source diff at `97c4968`; final local emulator output.
**Evidence:** [review](../../stage3-review.md),
[before course race](../../evidence/stage3/05-before-course-race-correction.txt),
[after races](../../evidence/stage3/11-after-all-race-corrections.txt).

**Actions:** 3:20–3:50 explain course-delete interleaving and orphan prevention;
3:50–4:20 explain concurrent completion overwritten by replanning;
4:20–4:45 show transaction reads/writes and actual asserted saved state;
4:45–5:00 ask Chris how far passing tests establish acceptance.

**Suggested narration:**
“A task could pass a course check just before that course was deleted. Another
case read an incomplete task, then replanning overwrote a concurrent completion.
The review preserved controlled failures before correction. Checks and writes
now share transactions, so the operation retries against changed data rather than
saving stale assumptions. The regression assertions inspect persisted outcomes;
checking that a helper was called would miss the defect. The emulator also tests
independent clients for shared advisor admission and concurrent duplicate imports.
These were confirmed integration defects, not a demonstrated cross-account
exploit. Chris, what can we honestly conclude from the final passing counts?”

**Dynamic handoff:** Chris answers by separating unit, emulator, manual and production.
Do not invent a personal debugging story or state that Tyler implemented the fixes.

## 5:00–6:45 — Chris: acceptance and assurance boundaries (105 seconds)

**Screen:** [verification](../verification.md), current acceptance matrix, actual
build failure and manual checklist. **Evidence:** [Stage 4 outputs](../../evidence/stage4/01-final-checks.txt),
[emulator results](../../evidence/stage4/02-final-firebase.txt).

**Actions:** 5:00–5:30 compare 220+5 expected / 324 / 368 / 376 ordinary progression;
5:30–5:55 explain current 19 separate emulator passes and quality gates;
5:55–6:25 show matrix examples and blocked Make build; 6:25–6:45 ask Sai for one
operator gate, then hand to Cos. Sai answers briefly: actual egress/IAM/provider policy.

**Suggested narration:**
“The baseline had 220 ordinary passes and five expected failures. After fixes we
have 376 ordinary passes and twenty-three separate emulator passes, with no expected
failures. Current normal-run skips are those emulator tests, not discarded defects.
Lint, formatting, isolation, TypeScript and tracker checks pass. But the matrix
still distinguishes automated criteria from implemented-but-unverified, partial
and blocked criteria. All three subsequent source-review findings also reproduced and were corrected: stale
allocations, imported-title flexibility and RDATE. No manual demonstration has been recorded in this
package. The build stops before compilation because Make context is unavailable;
we did not invent an environment ID or weaken controls. Product rehearsal and
production verification remain gates. Sai, name one operator check that tests
cannot replace. Cos, how does that uncertainty appear in our sprint tracking?”

If humans later run real checks, update narration to their actual recorded results,
keeping historical Stage 3 evidence unchanged. Do not read stale zero-manual claims
if new evidence exists, and do not fabricate evidence to remove the sentence.

## 6:45–8:45 — Cos and all: actual management, reflection and next actions (120 seconds)

**Screen:** [recorded burndown](../burndown.svg), CSV, backlog,
[proposed sync plan](../github-sync-plan.md), contribution worksheet and checklist.
**Evidence:** two actual observations, fresh read-only issue snapshot; no verified board.

**Actions:** 6:45–7:20 Cos explains actual flat chart and unestimated additions;
7:20–7:45 shows proposed issue updates and blocked board/ownership evidence;
7:45–8:25 each member contributes one **truthful** short reflection (about 8 seconds
per person, including Cos); 8:25–8:45 Cos confirms actual agreed next steps.

**Cos suggested narration:**
“Our chart uses two recorded observations, with sixty-eight estimated core hours
remaining and no human-verified completion credit. It is not actual time spent,
and we have not invented a descending trend. Extra exam and rescheduling scope
still needs team estimation. The local backlog and exact issue drafts are ready,
but remote changes require approval; the actual Project fields were unavailable.
Assignments, five genuine contributions and course AI requirements need team
confirmation. Let us each give one real observation and one next action, then
confirm who will perform the remaining checks.”

**Reflection prompts — supply your own facts, not invented answers:** Julian: one
claim he personally checked and one submission gate. Sai: one boundary he reviewed
and one unresolved policy. Tyler: one actual test he inspected and its limitation.
Chris: one criterion he actually evaluated and missing evidence. Cos: one planning
observation and a confirmed next action. Say only what each person actually did;
review these artifacts first if that is their real participation. Reflection does
not retroactively establish implementation credit.

**Closing cue:** Cos states only actions actually agreed in the meeting. If nobody
has accepted an owner/date, say it remains unassigned. Transition to final checklist
and end by 8:45 target, within required 7–10 minutes.

## Recording review

Verify five substantive participants, audible handoffs, readable evidence, correct
duration and truthful authorship/AI statements. Capture actual discussion rather
than claiming the proposed meeting already happened. No secret files, student data,
fabricated board screenshots or awarded grades. This script does not submit work,
authorize remote writes or substitute for the separate product demonstration.
