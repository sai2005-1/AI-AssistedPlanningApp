import { describe, expect, it } from 'vitest'

import { readFileSync } from 'node:fs'
import { parseICS, parseCalendar } from './ics'

// Synthetic calendars only. UTC DTSTART values keep ordinary fixtures independent
// of the host clock/timezone; run with TZ=UTC for reproducible recurrence checks.
function event(...properties: string[]) {
  return ['BEGIN:VEVENT', ...properties, 'END:VEVENT'].join('\r\n')
}

function calendar(...events: string[]) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', ...events, 'END:VCALENDAR'].join('\r\n')
}

function recurring(rule: string, ...properties: string[]) {
  return calendar(
    event(
      'UID:study-series',
      'SUMMARY:Study session',
      'DTSTART:20261207T150000Z',
      `RRULE:${rule}`,
      ...properties,
    ),
  )
}

describe('parseICS valid events', () => {
  it('reads a UTC event with an explicit end and metadata', () => {
    expect(
      parseICS(
        calendar(
          event(
            'UID:meeting-1',
            'SUMMARY:Project meeting',
            'DTSTART:20261207T150000Z',
            'DTEND:20261207T163000Z',
            'DESCRIPTION:Discuss the proposal',
            'LOCATION:Library room 12',
          ),
        ),
      ),
    ).toEqual([
      {
        uid: 'meeting-1',
        title: 'Project meeting',
        start: '2026-12-07T15:00:00.000Z',
        end: '2026-12-07T16:30:00.000Z',
        allDay: false,
        completed: false,
        description: 'Discuss the proposal',
        location: 'Library room 12',
        kind: 'other',
      },
    ])
  })

  it('defaults a date-only event to one full day', () => {
    const [parsed] = parseICS(
      calendar(
        event('UID:holiday', 'SUMMARY:Semester break', 'DTSTART;VALUE=DATE:20261207'),
      ),
    )
    expect(parsed).toMatchObject({
      allDay: true,
      start: '2026-12-07T00:00:00.000Z',
      end: '2026-12-08T00:00:00.000Z',
    })
  })

  it.each([
    [undefined, '2026-12-07T16:00:00.000Z'],
    ['DURATION:PT45M', '2026-12-07T15:45:00.000Z'],
    ['DURATION:P1DT2H3M4S', '2026-12-08T17:03:04.000Z'],
  ])('uses the duration or one-hour fallback: %s', (duration, end) => {
    const properties = duration ? [duration] : []
    const [parsed] = parseICS(
      calendar(event('SUMMARY:Meeting', 'DTSTART:20261207T150000Z', ...properties)),
    )
    expect(parsed.end).toBe(end)
  })

  it('prefers a valid explicit end over DURATION', () => {
    const [parsed] = parseICS(
      calendar(
        event(
          'SUMMARY:Meeting',
          'DTSTART:20261207T150000Z',
          'DTEND:20261207T170000Z',
          'DURATION:PT30M',
        ),
      ),
    )
    expect(parsed.end).toBe('2026-12-07T17:00:00.000Z')
  })

  it('unfolds CRLF continuation lines and decodes escaped text', () => {
    const [parsed] = parseICS(
      '\uFEFF' +
        calendar(
          event(
            'UID:escaped',
            'SUMMARY:Proposal\\, phase\\; one',
            'DTSTART:20261207T150000Z',
            'DESCRIPTION:First line\\nSecond ',
            ' line\\; details',
          ),
        ),
    )
    expect(parsed.title).toBe('Proposal, phase; one')
    expect(parsed.description).toBe('First line\nSecond line; details')
  })

  it('accepts LF line endings', () => {
    const source = calendar(event('SUMMARY:Meeting', 'DTSTART:20261207T150000Z')).replace(
      /\r\n/g,
      '\n',
    )
    expect(parseICS(source)).toHaveLength(1)
  })

  it.each(['STATUS:COMPLETED', 'X-CANVAS-COMPLETED:TRUE'])(
    'recognizes completion from %s',
    (property) => {
      const [parsed] = parseICS(
        calendar(
          event(
            'UID:assignment-42',
            'SUMMARY:Proposal',
            'DTSTART:20261207T150000Z',
            property,
          ),
        ),
      )
      expect(parsed).toMatchObject({ completed: true, kind: 'deadline' })
    },
  )

  it('generates a stable fallback UID when none is supplied', () => {
    const source = calendar(event('SUMMARY:Meeting', 'DTSTART:20261207T150000Z'))
    const [first] = parseICS(source)
    const [second] = parseICS(source)
    expect(first.uid).toBe('signal-1796655600000-Meeting')
    expect(second.uid).toBe(first.uid)
  })
})

describe('parseICS invalid or incomplete input', () => {
  it.each(['', 'not a calendar', 'BEGIN:VCALENDAR\nEND:VCALENDAR'])(
    'returns no events for %j',
    (source) => expect(parseICS(source)).toEqual([]),
  )

  it.each([
    ['SUMMARY:Missing start'],
    ['DTSTART:20261207T150000Z'],
    ['SUMMARY:   ', 'DTSTART:20261207T150000Z'],
    ['SUMMARY:Bad date', 'DTSTART:not-a-date'],
    ['SUMMARY:Cancelled', 'DTSTART:20261207T150000Z', 'STATUS:CANCELLED'],
  ])('skips an unusable VEVENT: %j', (...properties) => {
    expect(parseICS(calendar(event(...properties)))).toEqual([])
  })

  it('retains a valid sibling when another event is unusable', () => {
    const parsed = parseICS(
      calendar(
        event('SUMMARY:Missing start'),
        event('UID:valid', 'SUMMARY:Meeting', 'DTSTART:20261207T150000Z'),
      ),
    )
    expect(parsed.map((item) => item.uid)).toEqual(['valid'])
  })

  it('does not emit an unterminated event', () => {
    expect(parseICS('BEGIN:VEVENT\nSUMMARY:Meeting\nDTSTART:20261207T150000Z')).toEqual(
      [],
    )
  })
})

describe('parseICS recurrence boundaries', () => {
  it.each([0, 1, 3])('honors DAILY COUNT=%i', (count) => {
    const parsed = parseICS(recurring(`FREQ=DAILY;COUNT=${count}`))
    expect(parsed).toHaveLength(count)
    if (count === 3) {
      expect(parsed.map((item) => item.start)).toEqual([
        '2026-12-07T15:00:00.000Z',
        '2026-12-08T15:00:00.000Z',
        '2026-12-09T15:00:00.000Z',
      ])
    }
  })

  it('includes an occurrence exactly at UNTIL but none after it', () => {
    const parsed = parseICS(recurring('FREQ=DAILY;UNTIL=20261209T150000Z'))
    expect(parsed.map((item) => item.start)).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-08T15:00:00.000Z',
      '2026-12-09T15:00:00.000Z',
    ])
  })

  it('excludes an occurrence one second after UNTIL', () => {
    expect(parseICS(recurring('FREQ=DAILY;UNTIL=20261209T145959Z'))).toHaveLength(2)
  })

  it('returns no occurrences when UNTIL precedes DTSTART', () => {
    expect(parseICS(recurring('FREQ=DAILY;UNTIL=20261206T150000Z'))).toEqual([])
  })

  it('expands weekly recurrence with and without BYDAY', () => {
    expect(parseICS(recurring('FREQ=WEEKLY;COUNT=3')).map((item) => item.start)).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-14T15:00:00.000Z',
      '2026-12-21T15:00:00.000Z',
    ])
    expect(
      parseICS(recurring('FREQ=WEEKLY;BYDAY=MO,WE;COUNT=3')).map((item) => item.start),
    ).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-09T15:00:00.000Z',
      '2026-12-14T15:00:00.000Z',
    ])
  })

  it('caps a single recurring series at 100 occurrences', () => {
    const parsed = parseICS(recurring('FREQ=DAILY;COUNT=101'))
    expect(parsed).toHaveLength(100)
    expect(Date.parse(parsed[99].start) - Date.parse(parsed[0].start)).toBe(
      99 * 86_400_000,
    )
  })

  it('limits a distant UNTIL to the one-year expansion horizon', () => {
    const parsed = parseICS(recurring('FREQ=WEEKLY;COUNT=100;UNTIL=20281207T150000Z'))
    expect(parsed).toHaveLength(53)
    expect(parsed.at(-1)?.start).toBe('2027-12-06T15:00:00.000Z')
  })

  it('caps the returned calendar at 1,000 events', () => {
    const entries = Array.from({ length: 1001 }, (_, index) =>
      event(
        `UID:meeting-${index}`,
        `SUMMARY:Meeting ${index}`,
        'DTSTART:20261207T150000Z',
      ),
    )
    const parsed = parseICS(calendar(...entries))
    expect(parsed).toHaveLength(1000)
    expect(parsed[0].uid).toBe('meeting-0')
    expect(parsed.at(-1)?.uid).toBe('meeting-999')
  })
})

describe('parseICS corrected integrity regressions', () => {
  it('preserves an escaped literal backslash before the letter n', () => {
    const [parsed] = parseICS(
      calendar(
        event(
          'SUMMARY:Meeting',
          'DTSTART:20261207T150000Z',
          'DESCRIPTION:Path C:\\\\notes',
        ),
      ),
    )
    expect(parsed.description).toBe('Path C:\\notes')
  })

  it("applies the event's TZID rather than the host timezone", () => {
    const [parsed] = parseICS(
      calendar(event('SUMMARY:Tokyo meeting', 'DTSTART;TZID=Asia/Tokyo:20261207T090000')),
    )
    expect(parsed.start).toBe('2026-12-07T00:00:00.000Z')
  })

  it('honors RRULE INTERVAL when expanding daily events', () => {
    expect(
      parseICS(recurring('FREQ=DAILY;INTERVAL=2;COUNT=3')).map((item) => item.start),
    ).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-09T15:00:00.000Z',
      '2026-12-11T15:00:00.000Z',
    ])
  })

  it('excludes recurrence dates listed in EXDATE', () => {
    expect(
      parseICS(recurring('FREQ=DAILY;COUNT=3', 'EXDATE:20261208T150000Z')).map(
        (item) => item.start,
      ),
    ).toEqual(['2026-12-07T15:00:00.000Z', '2026-12-09T15:00:00.000Z'])
  })

  it('rejects an impossible calendar date rather than normalizing it', () => {
    expect(
      parseICS(
        calendar(event('SUMMARY:Impossible February date', 'DTSTART:20260230T150000Z')),
      ),
    ).toEqual([])
  })
})

describe('timezone, DST and recurrence integrity', () => {
  it.each([
    ['20260307T090000', '2026-03-07T14:00:00.000Z'],
    ['20260308T090000', '2026-03-08T13:00:00.000Z'],
    ['20261101T013000', '2026-11-01T05:30:00.000Z'],
  ])('converts New York wall time %s', (start, expected) => {
    expect(
      parseICS(
        calendar(event('SUMMARY:Exam', `DTSTART;TZID=America/New_York:${start}`)),
      )[0].start,
    ).toBe(expected)
  })
  it.each(['20260308T023000', '20260230T090000'])(
    'rejects nonexistent wall time %s',
    (start) => {
      expect(
        parseICS(
          calendar(event('SUMMARY:Exam', `DTSTART;TZID=America/New_York:${start}`)),
        ),
      ).toEqual([])
    },
  )
  it('rejects unknown TZID', () => {
    expect(
      parseICS(
        calendar(event('SUMMARY:Exam', 'DTSTART;TZID=Unknown/Place:20260307T090000')),
      ),
    ).toEqual([])
  })
  it.each(['UTC', 'America/Los_Angeles'])(
    'imports consistently under host zone %s',
    (zone) => {
      const previous = process.env.TZ
      try {
        process.env.TZ = zone
        expect(
          parseICS(calendar(event('SUMMARY:Floating', 'DTSTART:20260307T090000')))[0]
            .start,
        ).toBe('2026-03-07T09:00:00.000Z')
        expect(
          parseICS(
            calendar(
              event('SUMMARY:Midnight', 'DTSTART;TZID=Asia/Tokyo:20260307T003000'),
            ),
          )[0].start,
        ).toBe('2026-03-06T15:30:00.000Z')
      } finally {
        process.env.TZ = previous
      }
    },
  )
  it('keeps recurring local wall time across DST', () => {
    expect(
      parseICS(
        calendar(
          event(
            'SUMMARY:Class',
            'DTSTART;TZID=America/New_York:20260307T090000',
            'RRULE:FREQ=DAILY;COUNT=3',
          ),
        ),
      ).map((e) => e.start),
    ).toEqual([
      '2026-03-07T14:00:00.000Z',
      '2026-03-08T13:00:00.000Z',
      '2026-03-09T13:00:00.000Z',
    ])
  })
  it('uses weekly interval and BYDAY relative to week start', () => {
    expect(
      parseICS(recurring('FREQ=WEEKLY;BYDAY=MO,WE;INTERVAL=2;COUNT=4')).map(
        (e) => e.start,
      ),
    ).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-09T15:00:00.000Z',
      '2026-12-21T15:00:00.000Z',
      '2026-12-23T15:00:00.000Z',
    ])
  })
  it('combines multiple EXDATE lines and timezone-specific exclusions without extending COUNT', () => {
    expect(
      parseICS(
        calendar(
          event(
            'SUMMARY:Class',
            'DTSTART;TZID=America/New_York:20260307T090000',
            'RRULE:FREQ=DAILY;COUNT=4',
            'EXDATE;TZID=America/New_York:20260308T090000,20260309T090000',
            'EXDATE:20260310T130000Z',
          ),
        ),
      ).map((e) => e.start),
    ).toEqual(['2026-03-07T14:00:00.000Z'])
  })
  it.each([
    '20261301T090000Z',
    '20260100T090000Z',
    '20260101T240000Z',
    '20260101T096000Z',
    '20260229',
  ])('rejects impossible date %s', (start) => {
    expect(parseICS(calendar(event('SUMMARY:Invalid', `DTSTART:${start}`)))).toEqual([])
  })
  it.each([
    'FREQ=DAILY;INTERVAL=0',
    'FREQ=DAILY;COUNT=NaN',
    'FREQ=MONTHLY',
    'FREQ=WEEKLY;BYDAY=BAD',
  ])('reports malformed or unsupported recurrence %s', (rule) => {
    expect(() => parseICS(recurring(rule))).toThrow()
  })
  it('deduplicates identical UID and start pairs while preserving series instances', () => {
    const entry = event(
      'UID:same',
      'SUMMARY:Class',
      'DTSTART:20261207T150000Z',
      'RRULE:FREQ=DAILY;COUNT=3',
    )
    expect(parseICS(calendar(entry, entry))).toHaveLength(3)
  })
  it('bounds processing even if duplicate series consume the output budget slowly', () => {
    const entry = event(
      'UID:same',
      'SUMMARY:Class',
      'DTSTART:20261207T150000Z',
      'RRULE:FREQ=DAILY;COUNT=100',
    )
    expect(() => parseICS(calendar(...Array.from({ length: 300 }, () => entry)))).toThrow(
      'work limit',
    )
  })
})

it('reports series truncation and rejects excessive property work without partial saving', () => {
  expect(parseCalendar(recurring('FREQ=DAILY;COUNT=101')).truncated).toBe(true)
  expect(() =>
    parseICS(
      calendar(
        event(
          'SUMMARY:Meeting',
          'DTSTART:20261207T150000Z',
          ...Array.from({ length: 20001 }, () => 'EXDATE:20261208T150000Z'),
        ),
      ),
    ),
  ).toThrow('property limit')
})
it('imports the synthetic Canvas fixture with DST, exclusions and literal text intact', () => {
  const text = readFileSync(
    new URL('../../docs/sprint3/fixtures/canvas-synthetic.ics', import.meta.url),
    'utf8',
  )
  const events = parseICS(text)
  expect(events.map((e) => e.start)).toEqual([
    '2027-03-13T14:00:00.000Z',
    '2027-03-17T13:00:00.000Z',
  ])
  expect(events[0].description).toBe('Path C:\\notes\nSynthetic calendar only')
})

describe('Stage 3 adversarial processing review', () => {
  it('counts comma-separated exclusions against a global work limit', () => {
    const exclusions = Array.from({ length: 20_001 }, () => '20261208T150000Z').join(',')
    expect(() =>
      parseCalendar(
        calendar(
          event('SUMMARY:Study', 'DTSTART:20261207T150000Z', `EXDATE:${exclusions}`),
        ),
      ),
    ).toThrow('work limit')
  })
  it('rejects unsupported recurrence overrides rather than duplicating the original and moved occurrence', () => {
    expect(() =>
      parseCalendar(
        calendar(
          event(
            'UID:series',
            'SUMMARY:Moved study',
            'DTSTART:20261208T170000Z',
            'RECURRENCE-ID:20261208T150000Z',
          ),
        ),
      ),
    ).toThrow('override')
  })
  it('rejects an excessively long identity instead of amplifying hashing and database work', () => {
    expect(() =>
      parseCalendar(
        calendar(
          event(
            `UID:${'x'.repeat(1025)}`,
            'SUMMARY:Study',
            'DTSTART:20261207T150000Z',
            'RRULE:FREQ=DAILY;COUNT=100',
          ),
        ),
      ),
    ).toThrow('identity')
  })
})

describe('external review: explicit recurrence dates', () => {
  it.each([
    ['RDATE:20261209T150000Z', ''],
    ['RDATE;VALUE=DATE:20261209', 'RRULE:FREQ=DAILY;COUNT=2'],
    ['RDATE;VALUE=PERIOD:20261209T150000Z/PT1H', ''],
  ])('rejects unsupported %s instead of silently losing occurrences', (rdate, rule) => {
    expect(() =>
      parseCalendar(
        calendar(
          event(
            'UID:rdate',
            'SUMMARY:Meeting',
            'DTSTART:20261207T150000Z',
            rdate,
            ...(rule ? [rule] : []),
          ),
        ),
      ),
    ).toThrow(/RDATE.*expanded/i)
  })
})
