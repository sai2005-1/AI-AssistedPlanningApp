import { beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
const mocks = vi.hoisted(() => ({ cookies: vi.fn(), verify: vi.fn(), get: vi.fn() }))
vi.mock('next/headers', () => ({ cookies: mocks.cookies }))
vi.mock('@/lib/firebase-admin', () => ({
  getFirebaseAdminAuth: () => ({ verifySessionCookie: mocks.verify }),
  getTeamFirestore: () => ({
    collection: (collection: string) => ({
      doc: (id: string) => ({ get: () => mocks.get(collection, id) }),
    }),
  }),
}))
import { requireAppUser } from './app-auth'
beforeEach(() => {
  vi.resetAllMocks()
  mocks.cookies.mockResolvedValue({ get: () => ({ value: 'synthetic-session' }) })
  mocks.verify.mockResolvedValue({ uid: 'auth-a' })
  mocks.get.mockImplementation(async (collection: string) =>
    collection === 'authUserProfiles'
      ? { data: () => ({ profileId: 'profile-a' }) }
      : {
          exists: true,
          id: 'profile-a',
          data: () => ({
            authUid: 'auth-a',
            email: 'synthetic@example.test',
            name: 'Synthetic',
            username: 'synthetic',
            role: 'student',
          }),
        },
  )
})
describe('server session authorization', () => {
  it('requires a cookie before accessing auth or profiles', async () => {
    mocks.cookies.mockResolvedValue({ get: () => undefined })
    expect(await requireAppUser()).toBe(null)
    expect(mocks.verify).not.toHaveBeenCalled()
    expect(mocks.get).not.toHaveBeenCalled()
  })
  it.each(['revoked', 'expired', 'malformed'])(
    'rejects %s sessions and checks revocation',
    async (reason) => {
      mocks.verify.mockRejectedValue(new Error(reason))
      expect(await requireAppUser()).toBe(null)
      expect(mocks.verify).toHaveBeenCalledWith('synthetic-session', true)
      expect(mocks.get).not.toHaveBeenCalled()
    },
  )
  it('maps a verified UID to its own valid profile', async () => {
    expect(await requireAppUser()).toMatchObject({ id: 'profile-a', role: 'student' })
    expect(mocks.get).toHaveBeenCalledWith('authUserProfiles', 'auth-a')
  })
  it('rejects a mapping to a different auth UID', async () => {
    mocks.get.mockImplementation(async (collection: string) =>
      collection === 'authUserProfiles'
        ? { data: () => ({ profileId: 'foreign' }) }
        : { exists: true, id: 'foreign', data: () => ({ authUid: 'auth-b' }) },
    )
    expect(await requireAppUser()).toBe(null)
  })
  it('rejects missing profiles', async () => {
    mocks.get.mockResolvedValue({ exists: false, data: () => undefined })
    expect(await requireAppUser()).toBe(null)
  })
})
