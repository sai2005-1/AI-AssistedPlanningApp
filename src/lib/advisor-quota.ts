import 'server-only'

import { createHash } from 'node:crypto'
import { Timestamp, type Firestore } from 'firebase-admin/firestore'
import { getTeamFirestore } from './firebase-admin'

// One bounded document per account, shared by every server instance. The
// transaction is the authorization point for provider access; errors fail closed.
// No prompt, response, email, or credentials are stored. TTL is optional cleanup,
// never a prerequisite for correctness.
export async function takeAdvisorQuota(
  userId: string,
  db: Firestore = getTeamFirestore(),
  now = Date.now(),
): Promise<boolean> {
  const key = createHash('sha256').update(userId).digest('hex')
  const ref = db.collection('advisorQuotas').doc(key)
  return db.runTransaction(
    async (transaction) => {
      const snapshot = await transaction.get(ref)
      const data = snapshot.data()
      const active = typeof data?.resetAt === 'number' && data.resetAt > now
      if (active && (!Number.isSafeInteger(data?.count) || data.count < 0))
        throw new Error('Invalid quota state.')
      const count = active ? (data!.count as number) : 0
      if (count >= 10) return false
      const resetAt = active ? (data!.resetAt as number) : now + 60_000
      transaction.set(ref, {
        count: count + 1,
        resetAt,
        expiresAt: Timestamp.fromMillis(resetAt + 86_400_000),
      })
      return true
    },
    { maxAttempts: 20 },
  )
}
