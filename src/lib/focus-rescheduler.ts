import { wallInTimeZone, wallToDate } from './calendar-time'
export class PlanningError extends Error {}

export type FocusEvent = {
  id: string
  start: string
  end: string
  kind: string
  flexible?: boolean
  completed?: boolean
  timeZone?: string
}
export function isFlexibleStudyBlock(event: Pick<FocusEvent, 'kind' | 'flexible'>) {
  return event.kind === 'study' && event.flexible === true
}
export function overlaps(
  a: Pick<FocusEvent, 'start' | 'end'>,
  b: Pick<FocusEvent, 'start' | 'end'>,
) {
  return (
    Date.parse(a.start) < Date.parse(b.end) && Date.parse(b.start) < Date.parse(a.end)
  )
}
export function endOfPlanningWeek(now: Date) {
  const end = new Date(now)
  end.setDate(end.getDate() + 7 - ((end.getDay() + 6) % 7))
  end.setHours(0, 0, 0, 0)
  return end
}
export function rescheduleFocusBlock(
  target: FocusEvent,
  events: FocusEvent[],
  now = new Date(),
) {
  if (!isFlexibleStudyBlock(target) || target.completed)
    throw new PlanningError(
      'Only an unfinished explicitly flexible study block can be rescheduled.',
    )
  const originalStart = new Date(target.start),
    originalEnd = new Date(target.end)
  const duration = originalEnd.getTime() - originalStart.getTime()
  if (!Number.isFinite(duration) || duration <= 0 || duration > 12 * 3_600_000)
    throw new PlanningError('That study block has an invalid duration.')
  const zone = target.timeZone || 'UTC'
  const localNow = wallInTimeZone(now, zone)
  const localStart = wallInTimeZone(originalStart, zone)
  const cutoffWall = new Date(localStart)
  cutoffWall.setUTCHours(12, 0, 0, 0)
  const cutoff = wallToDate(cutoffWall, zone)
  if (!cutoff || now >= cutoff)
    throw new PlanningError(
      'Auto-reschedule is available before noon on the conflict day.',
    )
  const horizon = new Date(localNow)
  horizon.setUTCDate(horizon.getUTCDate() + 7 - ((horizon.getUTCDay() + 6) % 7))
  horizon.setUTCHours(0, 0, 0, 0)
  const busy = events.filter(
    (event) =>
      event.id !== target.id && !(isFlexibleStudyBlock(event) && event.completed),
  )
  if (!busy.some((event) => overlaps(target, event)))
    throw new PlanningError('This study block has no calendar conflict.')
  const day = new Date(Math.max(localNow.getTime(), localStart.getTime()))
  day.setUTCHours(0, 0, 0, 0)
  while (day < horizon) {
    const beginWall = new Date(day)
    beginWall.setUTCHours(8, 0, 0, 0)
    const endWall = new Date(day)
    endWall.setUTCHours(20, 0, 0, 0)
    const begin = wallToDate(beginWall, zone),
      end = wallToDate(endWall, zone)
    if (!begin || !end)
      throw new PlanningError('The planning window is invalid in this time zone.')
    let cursor = Math.max(begin.getTime(), now.getTime(), originalStart.getTime())
    const intervals = busy
      .map((event) => [Date.parse(event.start), Date.parse(event.end)])
      .filter(([start, finish]) => finish > cursor && start < end.getTime())
      .sort((a, b) => a[0] - b[0])
    for (const [start, finish] of intervals) {
      if (start - cursor >= duration) break
      cursor = Math.max(cursor, finish)
    }
    if (end.getTime() - cursor >= duration)
      return {
        start: new Date(cursor).toISOString(),
        end: new Date(cursor + duration).toISOString(),
      }
    day.setUTCDate(day.getUTCDate() + 1)
  }
  throw new PlanningError(
    'No full study slot remains this week. Try shorter split sessions or plan next week manually.',
  )
}

// Replanning stores Quick Add focus time on tasks. These intervals must also
// participate in collision detection; calendar-linked tasks already have a block.
export function scheduledTaskEvents(
  tasks: Array<{
    id: string
    status: string
    plannedStart?: string
    estimatedMinutes: number
    calendarEventId?: string
  }>,
  calendarIds: ReadonlySet<string>,
): FocusEvent[] {
  return tasks.flatMap((task) => {
    if (
      task.status !== 'scheduled' ||
      !task.plannedStart ||
      (task.calendarEventId && calendarIds.has(task.calendarEventId))
    )
      return []
    const start = Date.parse(task.plannedStart)
    if (!Number.isFinite(start) || !Number.isFinite(task.estimatedMinutes)) return []
    const duration = Math.max(30, Math.min(240, task.estimatedMinutes)) * 60_000
    return [
      {
        id: `task:${task.id}`,
        kind: 'task-focus',
        start: new Date(start).toISOString(),
        end: new Date(start + duration).toISOString(),
      },
    ]
  })
}
