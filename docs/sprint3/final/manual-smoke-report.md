# Local boot and visual inspection

**Recorded:** December 8, 2026 · **Tester:** Julian

| Check | Observation |
| --- | --- |
| Runtime | Local Next.js application launched using `pnpm dev:emulator` |
| Data configuration | Script configured for Firebase Auth, Firestore and Storage emulators under `demo-signal` |
| Application access | Authenticated browser access succeeded |
| Visual inspection | All feature areas viewed; no obvious errors reported |
| Reference source | `b669309f26fc487adfa9ebeb11a7078a17133fd1`; actual terminal HEAD not captured |
| Evidence limitations | Exact run timestamp, original terminal transcript, screenshots and independent reviewer not recorded |

The inspection established local boot and visual access, not individual workflow acceptance. Authentication lifecycle, account isolation, calendar mutations, Advisor approvals, exam planning, conflict movement and Undo, team permissions, retained-database restart and accessibility behavior require separate functional checks.

See the [manual acceptance checklist](manual-acceptance-checklist.md) and [acceptance matrix](../acceptance-matrix.md). The recorded automated and emulator results are available in [verification.md](verification.md).
