import { createHash } from 'node:crypto'
import { Firestore } from 'firebase-admin/firestore'
import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import { getTeamFirestore } from './firebase-admin'
import { takeAdvisorQuota } from './advisor-quota'
const users: string[] = []
function user() {
  const id = crypto.randomUUID()
  users.push(id)
  return id
}
afterEach(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) return
  for (const id of users.splice(0))
    await getTeamFirestore()
      .collection('advisorQuotas')
      .doc(createHash('sha256').update(id).digest('hex'))
      .delete()
})
describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)(
  'shared advisor quota emulator',
  () => {
    it('atomically shares ten admissions across independent instances and restarts', async () => {
      const id = user()
      const db = getTeamFirestore()
      const independent = new Firestore({
        projectId: process.env.GCLOUD_PROJECT || 'demo-signal',
      })
      try {
        const now = Date.now()
        const results = await Promise.all(
          Array.from({ length: 12 }, (_, i) =>
            takeAdvisorQuota(id, i % 2 ? db : independent, now),
          ),
        )
        expect(results.filter(Boolean)).toHaveLength(10)
        expect(await takeAdvisorQuota(id, independent, now + 59_999)).toBe(false)
        expect(await takeAdvisorQuota(user(), independent, now)).toBe(true)
        expect(await takeAdvisorQuota(id, db, now + 60_000)).toBe(true)
      } finally {
        await independent.terminate()
      }
    }, 30000)

    it('rejects corrupted active quota state without resetting its budget', async () => {
      const id = user(),
        db = getTeamFirestore(),
        now = Date.now()
      const ref = db
        .collection('advisorQuotas')
        .doc(createHash('sha256').update(id).digest('hex'))
      await ref.set({ count: 0.5, resetAt: now + 60_000 })
      await expect(takeAdvisorQuota(id, db, now)).rejects.toThrow('Invalid quota state')
      expect((await ref.get()).data()?.count).toBe(0.5)
    })
  },
)
