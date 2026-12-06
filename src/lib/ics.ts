import { wallToDate } from './calendar-time'

export type ParsedCalendarEvent = {
  flexible?: boolean
  allDay: boolean
  completed: boolean
  description?: string
  end: string
  kind: 'class' | 'lab' | 'office' | 'deadline' | 'study' | 'other'
  location?: string
  microReviews?: string[]
  timeZone?: string
  start: string
  title: string
  uid: string
}

type RawProperty = {
  params: Record<string, string>
  value: string
}

type RawEvent = Record<string, RawProperty>

const dayIndexes: Record<string, number> = {
  SU: 0,
  MO: 1,
  TU: 2,
  WE: 3,
  TH: 4,
  FR: 5,
  SA: 6,
}

// Floating and DATE values use UTC as Signal's explicit import convention.
// TZID values use IANA zones. Nonexistent DST wall times are rejected; repeated
// wall times choose the first occurrence, as RFC 5545 specifies.

function parseDate(
  property?: RawProperty,
): { allDay: boolean; date: Date; wall: Date; zone: string } | null {
  if (!property) return null
  const match = property.value
    .trim()
    .match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/)
  if (!match) return null
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map((value) => Number(value ?? 0))
  if (
    year < 100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  )
    return null
  const wall = new Date(Date.UTC(year, month - 1, day, hour, minute, second))
  if (wall.getUTCMonth() !== month - 1 || wall.getUTCDate() !== day) return null
  const allDay = !match[4]
  const zone = allDay || match[7] === 'Z' ? 'UTC' : property.params.TZID || 'UTC'
  const date = zone === 'UTC' ? wall : wallToDate(wall, zone)
  return date ? { allDay, date, wall, zone } : null
}

function clean(value = '') {
  return value
    .replace(/\\([nN,;\\])/g, (_match, escaped: string) =>
      escaped.toLowerCase() === 'n' ? '\n' : escaped,
    )
    .trim()
}

function inferKind(title: string): ParsedCalendarEvent['kind'] {
  const value = title.toLowerCase()
  if (value.includes('office hour')) return 'office'
  if (value.includes('lab')) return 'lab'
  if (value.includes('due') || value.includes('deadline') || value.includes('exam'))
    return 'deadline'
  if (value.includes('study') || value.includes('review')) return 'study'
  if (value.includes('class') || /\b[A-Z]{2,5}\s?\d{3,4}\b/i.test(title)) return 'class'
  return 'other'
}

function expandEvent(
  raw: RawEvent,
  budget: { remaining: number; truncated: boolean },
): ParsedCalendarEvent[] {
  const parsedStart = parseDate(raw.DTSTART)
  const summary = clean(raw.SUMMARY?.value)
  if (!parsedStart || !summary || raw.STATUS?.value.toUpperCase() === 'CANCELLED')
    return []
  if (raw['RECURRENCE-ID'])
    throw new Error(
      'Calendar recurrence overrides are not supported. Export expanded events instead.',
    )
  if ((raw.UID?.value.length ?? 0) > 1024)
    throw new Error('Calendar event identity exceeds 1,024 characters.')
  const parsedEnd = parseDate(raw.DTEND)
  const parsedDuration = raw.DURATION?.value.match(
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/,
  )
  const durationFromProperty = parsedDuration
    ? Number(parsedDuration[1] ?? 0) * 86_400_000 +
      Number(parsedDuration[2] ?? 0) * 3_600_000 +
      Number(parsedDuration[3] ?? 0) * 60_000 +
      Number(parsedDuration[4] ?? 0) * 1000
    : 0
  const dateDuration = parsedEnd
    ? parsedEnd.date.getTime() - parsedStart.date.getTime()
    : 0
  const duration =
    (dateDuration > 0 && dateDuration) ||
    durationFromProperty ||
    (parsedStart.allDay ? 86_400_000 : 3_600_000)
  const uid = clean(raw.UID?.value) || `signal-${parsedStart.date.getTime()}-${summary}`
  const base = {
    allDay: parsedStart.allDay,
    ...(raw.DTSTART.params.TZID ? { timeZone: parsedStart.zone } : {}),
    completed:
      raw.STATUS?.value.toUpperCase() === 'COMPLETED' ||
      raw['X-CANVAS-COMPLETED']?.value.toUpperCase() === 'TRUE',
    description: clean(raw.DESCRIPTION?.value).slice(0, 2000),
    kind:
      uid.toLowerCase().includes('assignment') ||
      clean(raw.DESCRIPTION?.value).toLowerCase().includes('assignment')
        ? ('deadline' as const)
        : inferKind(summary),
    location: clean(raw.LOCATION?.value).slice(0, 200),
    title: summary.slice(0, 200),
    uid,
  }

  const makeEvent = (start: Date): ParsedCalendarEvent => ({
    ...base,
    end: new Date(start.getTime() + duration).toISOString(),
    start: start.toISOString(),
  })

  const exclusions = new Set<string>()
  for (const [key, property] of Object.entries(raw)) {
    if (!key.startsWith('EXDATE')) continue
    const values = property.value.split(',')
    if (values.length > budget.remaining)
      throw new Error(
        'Calendar processing work limit exceeded. Export a smaller calendar.',
      )
    budget.remaining -= values.length
    for (const value of values) {
      const date = parseDate({ params: property.params, value })
      if (date) exclusions.add(date.date.toISOString())
    }
  }
  if (!raw.RRULE)
    return exclusions.has(parsedStart.date.toISOString())
      ? []
      : [makeEvent(parsedStart.date)]
  const rule: Record<string, string> = Object.fromEntries(
    raw.RRULE.value
      .toUpperCase()
      .split(';')
      .map((part) => part.split('=')),
  )
  if (
    !['DAILY', 'WEEKLY'].includes(rule.FREQ) ||
    Object.keys(rule).some(
      (key) => !['FREQ', 'INTERVAL', 'COUNT', 'UNTIL', 'BYDAY', 'WKST'].includes(key),
    )
  ) {
    throw new Error(
      'This calendar uses an unsupported recurrence rule. Import a feed with daily or weekly events.',
    )
  }
  const countValue = Number(rule.COUNT ?? 100)
  const interval = Number(rule.INTERVAL ?? 1)
  if (
    !Number.isSafeInteger(interval) ||
    interval < 1 ||
    !Number.isSafeInteger(countValue) ||
    countValue < 0
  ) {
    throw new Error('Calendar recurrence COUNT or INTERVAL is invalid.')
  }
  if (countValue > 100) budget.truncated = true
  const count = Math.min(countValue, 100)
  const until = rule.UNTIL
    ? parseDate({ params: raw.DTSTART.params, value: rule.UNTIL })?.date
    : null
  if (rule.UNTIL && !until) throw new Error('Calendar recurrence UNTIL is invalid.')
  const horizon = Math.min(
    until?.getTime() ?? parsedStart.date.getTime() + 180 * 86_400_000,
    parsedStart.date.getTime() + 365 * 86_400_000,
  )
  const days = rule.BYDAY?.split(',').map((day) => dayIndexes[day])
  const weekStart = dayIndexes[rule.WKST ?? 'MO']
  if (
    (days && days.some((day) => !Number.isInteger(day))) ||
    !Number.isInteger(weekStart)
  ) {
    throw new Error('Calendar recurrence weekday is invalid.')
  }
  const startWeekday = parsedStart.wall.getUTCDay()
  const weekOffset = (startWeekday - weekStart + 7) % 7
  const events: ParsedCalendarEvent[] = []
  let occurrences = 0
  for (let day = 0; day <= 366 && occurrences < count; day++) {
    if (--budget.remaining < 0)
      throw new Error(
        'Calendar recurrence work limit exceeded. Export a smaller date range.',
      )
    const wall = new Date(parsedStart.wall.getTime() + day * 86_400_000)
    const eligible =
      rule.FREQ === 'DAILY'
        ? day % interval === 0 && (!days || days.includes(wall.getUTCDay()))
        : Math.floor((day + weekOffset) / 7) % interval === 0 &&
          (days ? days.includes(wall.getUTCDay()) : wall.getUTCDay() === startWeekday)
    if (!eligible) continue
    const date = parsedStart.zone === 'UTC' ? wall : wallToDate(wall, parsedStart.zone)
    if (!date) continue
    if (date.getTime() > horizon) break
    occurrences++ // EXDATE removes instances after COUNT, without extending a series.
    if (!exclusions.has(date.toISOString())) events.push(makeEvent(date))
  }
  return events
}

export function parseCalendar(source: string): {
  events: ParsedCalendarEvent[]
  truncated: boolean
} {
  if (new TextEncoder().encode(source).byteLength > 5_000_000)
    throw new Error('Calendar is larger than 5 MB.')
  const unfolded = source.replace(/^\uFEFF/, '').replace(/\r?\n[ \t]/g, '')
  const lines = unfolded.split(/\r?\n/)
  const events: ParsedCalendarEvent[] = []
  let current: RawEvent | null = null
  let rawEvents = 0
  let exclusionIndex = 0
  let properties = 0
  const seen = new Set<string>()
  const budget = { remaining: 20_000, truncated: false }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    if (line.toUpperCase() === 'BEGIN:VEVENT') {
      if (++rawEvents > 5000) return { events, truncated: true }
      exclusionIndex = 0
      current = Object.create(null) as RawEvent
      continue
    }
    if (line.toUpperCase() === 'END:VEVENT') {
      if (current) {
        for (const event of expandEvent(current, budget)) {
          const key = JSON.stringify([event.uid, event.start])
          if (seen.has(key)) continue
          if (events.length >= 1000) return { events, truncated: true }
          seen.add(key)
          events.push(event)
        }
      }
      current = null
      continue
    }
    if (!current) continue
    const separator = line.indexOf(':')
    if (separator < 0) continue
    const [rawKey, ...rawParams] = line.slice(0, separator).split(';')
    const key = rawKey.toUpperCase()
    if (key === 'RDATE')
      throw new Error(
        'Calendar RDATE recurrence additions are not supported. Export expanded events instead.',
      )
    const params = Object.fromEntries(
      rawParams.map((parameter) => {
        const [name, ...parts] = parameter.split('=')
        return [name.toUpperCase(), parts.join('=').replace(/^"|"$/g, '')]
      }),
    )
    if (++properties > 20_000)
      throw new Error('Calendar property limit exceeded. Export a smaller calendar.')
    const storedKey = key === 'EXDATE' ? `EXDATE${exclusionIndex++}` : key
    current[storedKey] = { params, value: line.slice(separator + 1) }
  }

  return { events, truncated: budget.truncated }
}

export function parseICS(source: string): ParsedCalendarEvent[] {
  return parseCalendar(source).events
}
