import { describe, expect, it } from 'vitest'
import { buildExamPlan } from './workflow-planner'
const now = new Date('2027-04-01T12:00:00Z')
const prompt =
  'Exam: Systems midterm\nDate: 2027-04-20\nHours/day: 2\nTopics: Threads, Memory'
describe('exam study planning', () => {
  it('allocates ten daily two-hour topic blocks before two final mock reviews', () => {
    const plan = buildExamPlan(prompt, now)
    expect(plan.events).toHaveLength(12)
    expect(plan.events.every((event) => event.flexible === true)).toBe(true)
    expect(plan.tasks).toHaveLength(12)
    expect(plan.events.slice(0, 10).every((e) => e.title.includes('/10'))).toBe(true)
    expect(plan.events.slice(10).every((e) => e.title.includes('Mock review'))).toBe(true)
    for (let i = 0; i < 12; i++) {
      expect(Date.parse(plan.events[i].end) - Date.parse(plan.events[i].start)).toBe(
        2 * 3_600_000,
      )
      expect(plan.events[i].microReviews!.length).toBeGreaterThanOrEqual(2)
      if (i)
        expect(
          Date.parse(plan.events[i].start) - Date.parse(plan.events[i - 1].start),
        ).toBe(86_400_000)
    }
    expect(plan.events[0].microReviews).toContain('Active recall: Threads')
    expect(plan.events[1].microReviews).toContain('Spaced recall: Threads')
    expect(plan.events[10].start.slice(0, 10)).toBe('2027-04-18')
    expect(plan.events[11].start.slice(0, 10)).toBe('2027-04-19')
  })
  it('uses the requested hours and stable exam identity', () => {
    const plan = buildExamPlan(prompt.replace('Hours/day: 2', 'Hours/day: 1.5'), now)
    expect(plan.tasks[0].estimatedMinutes).toBe(90)
    expect(plan.key).toBe(buildExamPlan(prompt, now).key)
  })
  it.each(['2027-02-30', '2027-13-01', '2027-04-05'])(
    'rejects impossible or too-near exam date %s',
    (date) => {
      expect(() => buildExamPlan(prompt.replace('2027-04-20', date), now)).toThrow()
    },
  )
  it.each(['0', '9'])('rejects invalid daily hours %s', (hours) =>
    expect(() =>
      buildExamPlan(prompt.replace('Hours/day: 2', `Hours/day: ${hours}`), now),
    ).toThrow(),
  )
})
it('keeps exam blocks at 08:00 in the chosen zone across DST', () => {
  const plan = buildExamPlan(
    'Exam: Spring\nDate: 2027-03-20\nTopics: Memory\nTime zone: America/New_York',
    new Date('2027-03-01T00:00:00Z'),
  )
  expect(plan.events[0].start).toBe('2027-03-08T13:00:00.000Z')
  expect(plan.events[6].start).toBe('2027-03-14T12:00:00.000Z')
  expect(plan.events.every((event) => event.timeZone === 'America/New_York')).toBe(true)
})
it.each(['-1', 'NaN', ''])('rejects malformed explicit hours %j', (hours) =>
  expect(() =>
    buildExamPlan(prompt.replace('Hours/day: 2', `Hours/day: ${hours}`), now),
  ).toThrow(),
)
it('covers every supplied topic when the exam has more than ten topic areas', () => {
  const topics = Array.from({ length: 20 }, (_, i) => `Topic${i + 1}`)
  const plan = buildExamPlan(
    `Exam: Broad exam\nDate: 2027-04-20\nTopics: ${topics.join(', ')}`,
    now,
  )
  const activeGoals = plan.events
    .slice(0, 10)
    .flatMap((event) => event.microReviews ?? [])
    .join('\n')
  for (const topic of topics) expect(activeGoals).toMatch(new RegExp(`\\b${topic}\\b`))
})
it('reports an excessive topic list rather than silently discarding topics', () => {
  const topics = Array.from({ length: 21 }, (_, i) => `Topic${i + 1}`)
  expect(() =>
    buildExamPlan(
      `Exam: Broad exam\nDate: 2027-04-20\nTopics: ${topics.join(', ')}`,
      now,
    ),
  ).toThrow('20 topics')
})
