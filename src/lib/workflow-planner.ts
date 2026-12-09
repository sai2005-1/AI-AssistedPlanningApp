import { wallToDate } from './calendar-time'
import type { AssignmentType, ClassLevel } from './scoring'

export type PlannedTask = {
  assignmentType: AssignmentType
  classLevel: ClassLevel
  consequence: number
  dueDate: string
  estimatedMinutes: number
  goalAlignment: number
  title: string
}

export type PlannedEvent = {
  flexible?: boolean
  description?: string
  microReviews?: string[]
  timeZone?: string
  allDay: boolean
  end: string
  kind: 'deadline' | 'study'
  start: string
  title: string
}

export type WorkflowPlan = {
  key?: string
  events: PlannedEvent[]
  label: string
  tasks: PlannedTask[]
}

const monthPattern =
  /(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,\s*\d{4})?/i
const numericDatePattern = /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/
const isoDatePattern = /\b\d{4}-\d{2}-\d{2}\b/

function dateFromText(text: string, now: Date) {
  if (/\bin\s+(?:two|2)\s+weeks?\b/i.test(text)) {
    const result = new Date(now)
    result.setDate(result.getDate() + 14)
    return result
  }
  const match =
    text.match(isoDatePattern) ??
    text.match(monthPattern) ??
    text.match(numericDatePattern)
  if (!match) return null
  const hasYear = /\d{4}/.test(match[0])
  const candidate = new Date(hasYear ? match[0] : `${match[0]}, ${now.getFullYear()}`)
  if (Number.isNaN(candidate.getTime())) return null
  if (!hasYear && candidate.getTime() < now.getTime() - 2_592_000_000) {
    candidate.setFullYear(candidate.getFullYear() + 1)
  }
  return candidate
}

function atTime(date: Date, hour: number) {
  const result = new Date(date)
  result.setHours(hour, 0, 0, 0)
  return result
}

function addHours(date: Date, hours: number) {
  return new Date(date.getTime() + hours * 3_600_000)
}

function taskType(title: string): AssignmentType {
  const value = title.toLowerCase()
  if (value.includes('exam') || value.includes('midterm') || value.includes('test'))
    return 'exam'
  if (value.includes('read')) return 'reading'
  if (value.includes('lab')) return 'lab'
  if (value.includes('project') || value.includes('proposal') || value.includes('deck'))
    return 'project'
  return 'problem-set'
}

function cleanTitle(line: string) {
  return line
    .replace(isoDatePattern, '')
    .replace(monthPattern, '')
    .replace(numericDatePattern, '')
    .replace(/\b(?:due|deadline|on|at)\b/gi, '')
    .replace(/^[\s:–—-]+|[\s:–—-]+$/g, '')
    .replace(/\s+/g, ' ')
}

export function buildSyllabusPlan(prompt: string, now = new Date()): WorkflowPlan {
  const tasks: PlannedTask[] = []
  const events: PlannedEvent[] = []
  for (const line of prompt
    .split(/\n|;/)
    .map((value) => value.trim())
    .filter(Boolean)) {
    const parsedDate = dateFromText(line, now)
    if (!parsedDate) continue
    const due = atTime(parsedDate, 17)
    const title = cleanTitle(line) || 'Course deadline'
    const assignmentType = taskType(title)
    tasks.push({
      assignmentType,
      classLevel: '3000',
      consequence: assignmentType === 'exam' ? 90 : 68,
      dueDate: due.toISOString(),
      estimatedMinutes: assignmentType === 'reading' ? 60 : 120,
      goalAlignment: 72,
      title,
    })
    events.push({
      allDay: false,
      end: addHours(due, 1).toISOString(),
      kind: 'deadline',
      start: due.toISOString(),
      title,
    })
  }
  return { events, label: 'syllabus deadlines', tasks }
}

export function buildExamPlan(prompt: string, now = new Date()): WorkflowPlan {
  const field = (name: string) =>
    prompt.match(new RegExp(`^(?:${name})[ \t]*:[ \t]*([^\n]*)`, 'im'))?.[1].trim()
  const explicitDate = field('date')
  const dateValue = explicitDate ?? prompt.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
  if (dateValue) {
    const check = new Date(`${dateValue}T00:00:00Z`)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dateValue) ||
      !Number.isFinite(check.getTime()) ||
      check.toISOString().slice(0, 10) !== dateValue
    )
      throw new Error('Enter a valid exam date in YYYY-MM-DD format.')
  } else if (explicitDate !== undefined) throw new Error('Enter an exam date.')
  const examDate = dateValue
    ? new Date(`${dateValue}T09:00:00Z`)
    : (dateFromText(prompt, now) ?? addHours(now, 24 * 14))
  const kickoff = new Date(examDate)
  kickoff.setUTCDate(kickoff.getUTCDate() - 14)
  kickoff.setUTCHours(8, 0, 0, 0)
  const zone = field('time zone') || 'UTC'
  const firstWall = new Date(kickoff)
  firstWall.setUTCDate(firstWall.getUTCDate() + 2)
  const first = wallToDate(firstWall, zone)
  if (!first) throw new Error('Choose a valid IANA time zone.')
  if (first.getTime() <= now.getTime())
    throw new Error(
      'Choose an exam at least 13 days away to fit ten study days and the final mock reviews.',
    )
  const topicText = field('topics?')
  if (topicText !== undefined && !topicText) throw new Error('Enter at least one topic.')
  const topics = (topicText ?? 'Core concepts')
    .split(/[,;]+/)
    .map((topic) => topic.trim().slice(0, 100))
    .filter(Boolean)
  if (!topics.length) throw new Error('Enter at least one topic.')
  if (topics.length > 20)
    throw new Error('Use at most 20 topics, or combine related topic areas.')
  const hours = Number(field('hours(?:/day)?') ?? 2)
  if (!Number.isFinite(hours) || hours < 0.5 || hours > 8)
    throw new Error('Choose between 0.5 and 8 study hours per day.')
  const nameField = field('exam(?: name)?|name')
  if (nameField !== undefined && !nameField) throw new Error('Enter an exam name.')
  const examName =
    (
      nameField ??
      cleanTitle(prompt.split('\n')[0].replace(/\bin\s+(?:two|2)\s+weeks?\b/i, ''))
    )
      .trim()
      .slice(0, 160) || 'Midterm'
  const topicGroups = Array.from({ length: 10 }, (_, day) => {
    const group = topics.filter((_, topicIndex) => topicIndex % 10 === day)
    return group.length ? group.join(', ') : topics[day % topics.length]
  })
  const tasks: PlannedTask[] = []
  const events: PlannedEvent[] = []
  for (let index = 0; index < 12; index++) {
    const wall = new Date(kickoff)
    wall.setUTCDate(wall.getUTCDate() + index + 2)
    const session = wallToDate(wall, zone)
    if (!session) throw new Error('A planned time is not valid in this time zone.')
    const mock = index >= 10
    const topic = topicGroups[index % 10]
    const previous = topicGroups[(index + 9) % 10]
    const title = mock
      ? `${examName} · Mock review ${index - 9}/2`
      : `${examName} · Day ${index + 1}/10 · ${topic}`
    const microReviews = mock
      ? ['Complete a timed mock exam', 'Review mistakes and summary cards']
      : [
          `Active recall: ${topic}`,
          `Spaced recall: ${previous}`,
          'Make or review summary cards',
        ]
    const end = addHours(session, hours).toISOString()
    tasks.push({
      assignmentType: 'exam',
      classLevel: '3000',
      consequence: 92,
      dueDate: end,
      estimatedMinutes: hours * 60,
      goalAlignment: 88,
      title,
    })
    events.push({
      allDay: false,
      start: session.toISOString(),
      end,
      kind: 'study',
      flexible: true,
      title,
      description: microReviews.join('\n'),
      microReviews,
      timeZone: zone,
    })
  }
  return {
    key: `exam:${examDate.toISOString().slice(0, 10)}:${examName.toLowerCase()}`,
    events,
    label: 'exam study and mock-review sessions',
    tasks,
  }
}

function membersFromPrompt(prompt: string) {
  const match = prompt.match(/members?\s*:\s*([^\n]+)/i)
  if (!match) return ['Unassigned']
  const members = match[1]
    .split(/,|&|\band\b/i)
    .map((name) => name.replace(/[.\s]+$/g, '').trim())
    .filter(Boolean)
  return members.length ? members : ['Unassigned']
}

export function buildTeamPlan(prompt: string, now = new Date()): WorkflowPlan {
  const finalDate = dateFromText(prompt, now) ?? addHours(now, 24 * 7)
  const freeze = atTime(addHours(finalDate, -72), 17)
  const members = membersFromPrompt(prompt)
  const deliverables = ['Literature Review', 'Methodology', 'Slide Deck']
  const tasks = deliverables.map((deliverable, index): PlannedTask => {
    const due = new Date(freeze)
    due.setDate(due.getDate() - (deliverables.length - index - 1))
    return {
      assignmentType: 'project',
      classLevel: '3000',
      consequence: 82,
      dueDate: due.toISOString(),
      estimatedMinutes: 180,
      goalAlignment: 84,
      title: `[${members[index % members.length]}] ${deliverable}`,
    }
  })
  return {
    events: [
      {
        allDay: false,
        end: addHours(freeze, 1).toISOString(),
        kind: 'deadline',
        start: freeze.toISOString(),
        title: 'Internal peer-review freeze',
      },
    ],
    label: 'team sub-deliverables',
    tasks,
  }
}
