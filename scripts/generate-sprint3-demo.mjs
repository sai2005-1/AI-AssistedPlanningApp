#!/usr/bin/env node
// Writes synthetic local files only. Never connects to Firebase, Google or Payload.
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

const options = new Map()
for (let i = 2; i < process.argv.length; i += 2) {
  const flag = process.argv[i],
    value = process.argv[i + 1]
  if (!['--as-of', '--output'].includes(flag) || !value)
    throw new Error('Use --as-of <UTC ISO timestamp> and/or --output <directory>.')
  options.set(flag, value)
}
const asOf = new Date(options.get('--as-of') ?? Date.now())
if (!Number.isFinite(asOf.getTime()))
  throw new Error('The synthetic reference clock is invalid.')
const output = path.resolve(
  options.get('--output') ?? path.join(os.tmpdir(), 'signal-sprint3-demo'),
)
const day = new Date(asOf)
day.setUTCHours(0, 0, 0, 0)
const dated = (offset, hour) => {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + offset)
  date.setUTCHours(hour)
  return date
}
const stamp = (date) => date.toISOString().replace(/[-:]/g, '').replace('.000', '')
const dateKey = day.toISOString().slice(0, 10)
const calendar = (events) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Signal synthetic demo//EN',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n')
const event = (uid, title, start, end) =>
  [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `SUMMARY:${title}`,
    `DTSTART;TZID=UTC:${stamp(start).slice(0, -1)}`,
    `DTEND;TZID=UTC:${stamp(end).slice(0, -1)}`,
    'END:VEVENT',
  ].join('\r\n')
// Match the first app-generated exam block (08:00, exam date minus 12 days).
// Imported review/medical commitments stay fixed even when their title says review.
const conflictOffset = 2
const conflictStart = dated(conflictOffset, 9)
const monday = new Date(day)
monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
const nextMonday = new Date(monday)
nextMonday.setUTCDate(nextMonday.getUTCDate() + 7)
const conflictReady = conflictStart < nextMonday
const manifest = {
  generatedAtUtc: new Date().toISOString(),
  syntheticReferenceClockUtc: asOf.toISOString(),
  manualDemonstration: 'not_run',
  timeZone: 'UTC',
  output,
  personas: Array.from({ length: 5 }, (_, i) => ({
    slot: i + 1,
    assignment: 'subject to team confirmation',
    name: `Presenter slot ${i + 1}`,
    username: `signal_demo_${i + 1}`,
    email: `signal-demo-${i + 1}-${dateKey}@example.test`,
  })),
  passwordPolicy:
    'Choose emulator-only passwords privately. No passwords or credentials are generated or stored here.',
  calendarImport: {
    file: 'course.ics',
    firstImport: { created: 1, tasksCreated: 1, courseCode: 'ITSC 3155' },
    repeatImport: { created: 0, duplicates: 1 },
  },
  ambiguousImport: {
    file: 'ambiguous.ics',
    manualCourse: { code: 'MATH 1241', name: 'Synthetic Calculus', level: '1000' },
  },
  exam: {
    name: `Synthetic Systems ${dateKey}`,
    date: dated(14, 9).toISOString().slice(0, 10),
    hoursPerDay: 2,
    topics: ['Threads', 'Memory', 'Scheduling'],
    timeZone: 'UTC',
    expectedBlocks: 12,
    expectedStudyDays: 10,
    expectedMockReviews: 2,
  },
  conflict: {
    file: 'conflict.ics',
    readyForCurrentWeekDemoAtReferenceClock: conflictReady,
    startUtc: conflictStart.toISOString(),
    expectedMoveInOtherwiseEmptyWorkspaceUtc: dated(conflictOffset, 10).toISOString(),
    movableBlock:
      'The explicitly flexible 08:00 exam block generated in Signal, not either imported event.',
    importedEventsAreFixed: true,
    cutoffUtc: dated(conflictOffset, 12).toISOString(),
    note: conflictReady
      ? 'Recheck the actual clock before recording; other allocations can change the earliest slot.'
      : 'No safe scripted current-week recording window. Rehearse on an eligible day; do not bypass the noon/week guards.',
  },
  team: {
    title: 'Synthetic technical proposal',
    finalDeadlineUtc: dated(14, 17).toISOString(),
    freezeBoundaryUtc: dated(11, 17).toISOString(),
    invalidDeadlineUtc: new Date(dated(11, 17).getTime() + 1).toISOString(),
  },
}
await fs.mkdir(output, { recursive: true })
await Promise.all([
  fs.writeFile(
    path.join(output, 'course.ics'),
    calendar([
      event(
        `assignment-course-${dateKey}`,
        'Lab due [ITSC 3155]',
        dated(3, 9),
        dated(3, 10),
      ),
    ]),
  ),
  fs.writeFile(
    path.join(output, 'ambiguous.ics'),
    calendar([
      event(`assignment-ambiguous-${dateKey}`, 'Homework due', dated(4, 9), dated(4, 10)),
    ]),
  ),
  fs.writeFile(
    path.join(output, 'conflict.ics'),
    calendar([
      event(
        `study-${dateKey}`,
        'Required review seminar',
        conflictStart,
        dated(conflictOffset, 10),
      ),
      event(
        `fixed-${dateKey}`,
        'Medical appointment',
        conflictStart,
        dated(conflictOffset, 10),
      ),
    ]),
  ),
  fs.writeFile(
    path.join(output, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  ),
])
process.stdout.write(
  JSON.stringify({
    output,
    files: ['course.ics', 'ambiguous.ics', 'conflict.ics', 'manifest.json'],
    conflictReady,
    manualDemonstration: 'not_run',
  }) + '\n',
)
