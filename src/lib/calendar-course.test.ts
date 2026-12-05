import { describe, expect, it } from 'vitest'
import { detectCalendarCourse } from './calendar-course'
describe('calendar course detection', () => {
  it.each(['Lab due [ITSC 3155 Fall 2026]', 'itsc-3155 Exam', 'ITSC3155 Class'])(
    'detects %s',
    (title) => {
      expect(detectCalendarCourse({ title })).toEqual({
        code: 'ITSC 3155',
        level: '3000',
      })
    },
  )
  it('accepts a course code in description', () =>
    expect(
      detectCalendarCourse({ title: 'Lab due', description: 'Course: ITCS 5155' }),
    ).toEqual({ code: 'ITCS 5155', level: 'graduate' }))
  it.each(['Project meeting', 'ITSC 3155 / MATH 1241 joint exam'])(
    'leaves ambiguous or absent codes unlinked: %s',
    (title) => expect(detectCalendarCourse({ title })).toBe(null),
  )
})
