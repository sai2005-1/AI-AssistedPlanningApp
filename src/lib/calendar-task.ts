import type { AssignmentType } from './scoring'
import { detectCalendarCourse } from './calendar-course'

export type CalendarAssignmentInput = {
  completed?: boolean | null
  courseId?: string
  description?: string
  id: string | number
  start: string
  title: string
}

export function taskDataFromCalendarAssignment(event: CalendarAssignmentInput) {
  const lower = event.title.toLowerCase()
  const classLevel = detectCalendarCourse(event)?.level ?? '3000'
  const assignmentType: AssignmentType =
    lower.includes('final') || lower.includes('midterm') || lower.includes('exam')
      ? 'exam'
      : lower.includes('lab')
        ? 'lab'
        : lower.includes('project') ||
            lower.includes('paper') ||
            lower.includes('presentation') ||
            lower.includes('sprint')
          ? 'project'
          : lower.includes('read')
            ? 'reading'
            : 'problem-set'
  const estimatedMinutes =
    assignmentType === 'exam'
      ? 180
      : assignmentType === 'project'
        ? 240
        : assignmentType === 'lab'
          ? 150
          : assignmentType === 'reading'
            ? 60
            : 90
  const title = event.title.replace(/\s*\[[^\]]+\]\s*$/, '').trim() || event.title

  return {
    assignmentType,
    calendarEventId: String(event.id),
    careerAlignment: assignmentType === 'lab' || assignmentType === 'project' ? 70 : 42,
    classLevel,
    ...(event.courseId ? { courseId: event.courseId } : {}),
    consequence: assignmentType === 'exam' ? 92 : assignmentType === 'project' ? 84 : 72,
    dueDate: event.start,
    estimatedMinutes,
    goalAlignment: 76,
    status: event.completed ? ('done' as const) : ('open' as const),
    title,
  }
}
