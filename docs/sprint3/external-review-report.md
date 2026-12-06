# External source review — targeted correction report

Baseline published commit: `c6d7655c9a16bd1fa4cbe7260d89452e956c50d0`.
Correction source: `96ed820`. The user supplied three external-review hypotheses;
the external reviewer's identity, methods and other conclusions were not supplied.
Codex reproduced all three locally. This report does not invent a human approval,
production exploit, new sprint stage or additional feature scope.

| Finding | Severity / affected behavior | Controlled reproduction | Targeted correction |
| --- | --- | --- | --- |
| ER01 obsolete task allocation | Medium, schedule integrity: a successful replan could retain `scheduled`/`plannedStart` for work that no longer fits; new allocations can reuse that obsolete time | Two real Firestore cases: expired deadline and fully blocked planning window. Both left `scheduled` before correction. A replacement task can receive the obsolete slot. Completed/foreign tasks are asserted unchanged. | Within the existing transaction, delete obsolete `plannedStart` and reopen eligible unallocated tasks. Successfully allocated tasks keep new starts; completed and calendar-linked study tasks remain excluded. Existing completion-race protection retained. |
| ER02 imported commitment moved by inferred title | Medium, calendar integrity: `Mandatory review seminar` parses as `study` and could be moved despite being an external commitment | Imported synthetic ICS plus overlapping class: repository move resolved before correction; new expected rejection failed. Unit/UI cases also accepted missing/false flexibility and omitted a completed external review from busy time. | Only `study` blocks with explicit `flexible: true` can move. New generated exam plans opt in; import writes force false; repository reads additionally require manual/app provenance. UI, planning occupancy and Undo use the same rule. |
| ER03 silently ignored RDATE | Medium, recurrence integrity: missing explicit recurrence occurrences can hide deadlines/commitments | Three supported-shape properties (DATE-TIME, DATE with RRULE, PERIOD) returned normally before correction. An action test proves a later RDATE must reject the feed before saving an earlier valid event. | Reject RDATE with an actionable “Export expanded events instead” message. No recurrence feature expansion or partial save for this parser error. |

**Disposition:** all three confirmed and corrected locally. No finding is dismissed
as unreproduced or already adequate. No authorization bypass was claimed.

## Evidence and verification

New tests were added while production source still matched `c6d7655`. Retained
[unit/UI before log](evidence/external-review/01-before-unit.txt): 8 failed,
90 passed. [Emulator before log](evidence/external-review/02-before-firebase.txt):
3 failed, 19 passed. Each failure asserts the reported behavior, not a fabricated
expected result. Existing positive move fixtures now explicitly create local
flexible blocks; tests for foreign ownership, fixed commitments, Undo and task
collisions remain. Additional negative coverage rejects forged import flexibility
and legacy imported Undo metadata without changing the record.

[Targeted after log](evidence/external-review/03-after-unit.txt): 111 passed;
[emulator after log](evidence/external-review/04-after-firebase.txt): 23 passed.
[Full rerun](evidence/external-review/final-results.json) at correction source
`96ed820`: **376 ordinary passes, zero expected failures, 23 separate emulator
passes**. Normal-run skips are those same 23 emulator-only tests. Lint, formatting,
isolation, TypeScript, whitespace and tracker checks pass. Build still stops before
compilation on unavailable Make environment ID; no platform values were fabricated.
Final documentation commits change no application/test/config input after this
source commit. Log sanitization replaces the workspace path and removes terminal
whitespace only; assertion outcomes and timestamps remain intact.

## Compatibility and demonstration changes

Imported events remain fixed even when their titles contain “study” or “review”.
Legacy app study records without the explicit flag also remain fixed: there is
no silent migration or title-based opt-in. A student can regenerate an exam plan
with the existing explicit replacement warning/approval to create eligible blocks;
that operation removes old blocks/tasks/completion states as the UI warns. Do not
promise an import-flexibility toggle or automatic preservation of replaced progress.

The fixture generator now aligns fixed imported review/medical events at 09:00–10:00
with the first locally generated exam block at 08:00–10:00 (two days after the
reference date). Only that app block can move, normally to 10:00–12:00 in an
otherwise empty eligible week. The manifest flags when the day falls outside the
current week. Its offline consistency check uses a labelled synthetic clock;
**no browser demonstration was performed**. Update the Product recording to show
import immutability and move the new generated block, not an imported event.

## Remaining gates and scope

Human review, authenticated browser/restart/manual checks, Make production routes,
operator IAM/index/egress/provider decisions, missing original design acceptance,
five contribution records, actual board mapping, genuine reflection and recordings
remain pending. No tasks are promoted to verified, no points awarded and no burndown
completion invented. Prior Stage 1–4 logs/reports remain historical; this addendum
supersedes only the three affected claims. The old Stage 4 inventory describes its
original package, not the newly corrected files. Current evidence is versioned under
`evidence/external-review/`.

The user's latest instruction authorizes targeted corrections and pushing only
`sprint3/final-delivery`. No merge, deployment, force-push, unrelated branch change
or GitHub Issue modification is performed. Codex assistance includes reproduction,
source/test corrections, fixture alignment and documentation; human review remains
unassigned. Required Payload skills remain unavailable; installed Next client-boundary
guidance was read directly. No Payload schema/config or platform internals changed.
