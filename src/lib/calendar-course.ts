import type { ClassLevel } from './scoring'

export function normalizedCourseCode(code: string) {
  return code
    .toUpperCase()
    .replace(/[-\s]+/g, ' ')
    .trim()
}

// Canvas commonly appends [ITSC 3155 ...] to titles. Accept one unambiguous
// department/number pair; do not invent a course from an ordinary event name.
export function detectCalendarCourse(event: { title: string; description?: string }) {
  const codes = new Set(
    [
      ...`${event.title}\n${event.description ?? ''}`.matchAll(
        /\b([A-Z]{2,5})[- ]?(\d{4})\b/gi,
      ),
    ]
      .filter(
        (match) => !['FALL', 'TERM', 'YEAR', 'ROOM'].includes(match[1].toUpperCase()),
      )
      .map((match) => `${match[1].toUpperCase()} ${match[2]}`),
  )
  if (codes.size !== 1) return null
  const code = [...codes][0]
  const digit = Number(code.match(/\d/)![0])
  const level: ClassLevel =
    digit >= 5 ? 'graduate' : digit >= 1 ? (`${digit}000` as ClassLevel) : 'independent'
  return { code, level }
}
