import { describe, expect, it } from 'vitest'
import { overlaps, rescheduleFocusBlock } from './focus-rescheduler'
const now = new Date('2027-04-05T08:00:00Z') // Monday
const focus = {
  id: 'focus',
  kind: 'study',
  flexible: true,
  start: '2027-04-05T09:00:00Z',
  end: '2027-04-05T11:00:00Z',
}
const fixed = {
  id: 'exam',
  kind: 'deadline',
  start: '2027-04-05T10:00:00Z',
  end: '2027-04-05T12:00:00Z',
}
describe('conflict-aware focus rescheduling', () => {
  it('moves only the flexible block into the earliest complete slot after a hard exam', () => {
    const original = { ...fixed }
    expect(rescheduleFocusBlock(focus, [focus, fixed], now)).toEqual({
      start: '2027-04-05T12:00:00.000Z',
      end: '2027-04-05T14:00:00.000Z',
    })
    expect(fixed).toEqual(original)
    expect(overlaps(focus, fixed)).toBe(true)
  })
  it('handles chained and overlapping busy intervals', () => {
    const meeting = {
      ...fixed,
      id: 'meeting',
      start: '2027-04-05T11:00:00Z',
      end: '2027-04-05T15:00:00Z',
    }
    expect(rescheduleFocusBlock(focus, [fixed, meeting], now).start).toBe(
      '2027-04-05T15:00:00.000Z',
    )
  })
  it('rejects after-noon requests and immutable blocks', () => {
    expect(() =>
      rescheduleFocusBlock(focus, [fixed], new Date('2027-04-05T12:00:00Z')),
    ).toThrow('before noon')
    expect(() => rescheduleFocusBlock(fixed, [focus], now)).toThrow(
      'Only an unfinished explicitly flexible study',
    )
  })
  it('does not move a block without a conflict', () =>
    expect(() => rescheduleFocusBlock(focus, [], now)).toThrow('no calendar conflict'))
  it('never spills past Sunday and suggests splitting when no complete slot remains', () => {
    const sunday = {
      ...focus,
      start: '2027-04-11T18:00:00Z',
      end: '2027-04-11T20:00:00Z',
    }
    const blocked = {
      ...fixed,
      start: '2027-04-11T18:00:00Z',
      end: '2027-04-12T00:00:00Z',
    }
    expect(() =>
      rescheduleFocusBlock(sunday, [blocked], new Date('2027-04-11T08:00:00Z')),
    ).toThrow('split sessions')
  })
})
it('uses the block timezone for the noon gate', () => {
  const target = {
    ...focus,
    timeZone: 'America/New_York',
    start: '2027-04-05T13:00:00Z',
    end: '2027-04-05T15:00:00Z',
  }
  const exam = { ...fixed, start: '2027-04-05T14:00:00Z', end: '2027-04-05T16:00:00Z' }
  expect(
    rescheduleFocusBlock(target, [exam], new Date('2027-04-05T15:00:00Z')).start,
  ).toBe('2027-04-05T16:00:00.000Z')
  expect(() =>
    rescheduleFocusBlock(target, [exam], new Date('2027-04-05T16:00:00Z')),
  ).toThrow('before noon')
})

it.each([undefined, false])(
  'does not infer flexibility from a study label (%s)',
  (flexible) => {
    expect(() => rescheduleFocusBlock({ ...focus, flexible }, [fixed], now)).toThrow(
      'explicitly flexible',
    )
  },
)
it('keeps completed external review commitments occupied', () => {
  const external = { ...fixed, kind: 'study', completed: true, flexible: false }
  expect(rescheduleFocusBlock({ ...focus, flexible: true }, [external], now).start).toBe(
    '2027-04-05T12:00:00.000Z',
  )
})
