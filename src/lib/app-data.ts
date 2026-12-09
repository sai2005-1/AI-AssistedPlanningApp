import 'server-only'

import { createHash } from 'node:crypto'
import { FieldValue, type WriteBatch } from 'firebase-admin/firestore'
import { getTeamFirestore } from './firebase-admin'
import { calculateScore, type ScoreInput } from './scoring'
import { detectCalendarCourse, normalizedCourseCode } from './calendar-course'
import { taskDataFromCalendarAssignment } from './calendar-task'
import type { ParsedCalendarEvent } from './ics'
import {
  endOfPlanningWeek,
  rescheduleFocusBlock,
  scheduledTaskEvents,
  isFlexibleStudyBlock,
  PlanningError,
} from './focus-rescheduler'
import type { WorkflowPlan } from './workflow-planner'
import type {
  FirestoreCalendarEventDocument,
  FirestoreCourseDocument,
  FirestoreTaskDocument,
} from './firestore-models'

const TASKS = 'tasks'
const EVENTS = 'calendarEvents'
const COURSES = 'courses'

export type AppTaskInput = ScoreInput & {
  assignmentType: NonNullable<ScoreInput['assignmentType']>
  classLevel: NonNullable<ScoreInput['classLevel']>
  courseId?: string
  estimatedMinutes: number
  title: string
}

export type AppTask = AppTaskInput & {
  academicValue: number
  calendarEventId?: string
  careerValue: number
  courseId?: string
  id: string
  neglectFactor: number
  plannedStart?: string
  score: number
  status: 'done' | 'open' | 'scheduled'
  urgency: number
  workload: number
}

export type AppCalendarEvent = ParsedCalendarEvent & {
  courseId?: string
  id: string
  source: 'ics-file' | 'ics-url' | 'manual'
}

export type AppCourse = {
  code: string
  color: 'blue' | 'green' | 'gray'
  id: string
  level: NonNullable<ScoreInput['classLevel']>
  name: string
}

function deterministicId(scope: string, value: string) {
  return createHash('sha256').update(`${scope}\0${value}`).digest('hex')
}

function eventFromSnapshot(
  id: string,
  data: FirebaseFirestore.DocumentData,
): AppCalendarEvent {
  return {
    allDay: Boolean(data.allDay),
    ...(typeof data.timeZone === 'string' ? { timeZone: data.timeZone } : {}),
    completed: Boolean(data.completed),
    // External feeds and legacy records never gain flexibility from their title.
    flexible: data.source === 'manual' && data.flexible === true,
    description: typeof data.description === 'string' ? data.description : undefined,
    end: String(data.end ?? ''),
    id,
    kind: data.kind ?? 'other',
    ...(Array.isArray(data.microReviews)
      ? {
          microReviews: data.microReviews.filter(
            (item: unknown): item is string => typeof item === 'string',
          ),
        }
      : {}),
    location: typeof data.location === 'string' ? data.location : undefined,
    source: data.source,
    start: String(data.start ?? ''),
    title: String(data.title ?? ''),
    uid: String(data.uid ?? id),
    courseId: typeof data.courseId === 'string' ? data.courseId : undefined,
  }
}

function taskFromSnapshot(id: string, data: FirebaseFirestore.DocumentData): AppTask {
  return {
    academicValue: Number(data.academicValue ?? 0),
    assignmentType: data.assignmentType,
    calendarEventId:
      typeof data.calendarEventId === 'string' ? data.calendarEventId : undefined,
    careerAlignment: Number(data.careerAlignment ?? 35),
    careerValue: Number(data.careerValue ?? 0),
    classLevel: data.classLevel,
    consequence: Number(data.consequence ?? 55),
    courseId: typeof data.courseId === 'string' ? data.courseId : undefined,
    dueDate: typeof data.dueDate === 'string' ? data.dueDate : undefined,
    estimatedMinutes: Number(data.estimatedMinutes ?? 60),
    goalAlignment: Number(data.goalAlignment ?? 50),
    id,
    neglectFactor: Number(data.neglectFactor ?? 0),
    plannedStart: typeof data.plannedStart === 'string' ? data.plannedStart : undefined,
    score: Number(data.score ?? 0),
    status: data.status === 'done' || data.status === 'scheduled' ? data.status : 'open',
    title: String(data.title ?? ''),
    urgency: Number(data.urgency ?? 0),
    workload: Number(data.workload ?? 0),
  }
}

async function commitInBatches<T>(
  items: T[],
  write: (batch: WriteBatch, item: T) => void,
  batchSize = 400,
) {
  const db = getTeamFirestore()
  for (let index = 0; index < items.length; index += batchSize) {
    const batch = db.batch()
    for (const item of items.slice(index, index + batchSize)) write(batch, item)
    await batch.commit()
  }
}

export async function listUserTasks(userId: string, limit = 50) {
  const result = await getTeamFirestore()
    .collection(TASKS)
    .where('ownerId', '==', userId)
    .orderBy('score', 'desc')
    .limit(limit)
    .get()
  return result.docs.map((snapshot) => taskFromSnapshot(snapshot.id, snapshot.data()))
}

export async function listUserEvents(userId: string, from = new Date().toISOString()) {
  const result = await getTeamFirestore()
    .collection(EVENTS)
    .where('ownerId', '==', userId)
    .where('start', '>=', from)
    .orderBy('start', 'asc')
    .limit(100)
    .get()
  return result.docs.map((snapshot) => eventFromSnapshot(snapshot.id, snapshot.data()))
}

export async function listUserCourses(userId: string): Promise<AppCourse[]> {
  const result = await getTeamFirestore()
    .collection(COURSES)
    .where('ownerId', '==', userId)
    .orderBy('code', 'asc')
    .limit(100)
    .get()
  return result.docs.map((snapshot) => ({
    code: String(snapshot.data().code ?? ''),
    color:
      snapshot.data().color === 'green' || snapshot.data().color === 'gray'
        ? snapshot.data().color
        : 'blue',
    id: snapshot.id,
    level: snapshot.data().level,
    name: String(snapshot.data().name ?? ''),
  }))
}

export async function createUserCourse(
  userId: string,
  input: Omit<AppCourse, 'id'>,
): Promise<AppCourse> {
  const db = getTeamFirestore()
  const code = input.code.trim().toUpperCase()
  const reference = db.collection(COURSES).doc(`course_${deterministicId(userId, code)}`)
  const now = new Date().toISOString()
  const document: FirestoreCourseDocument = {
    ...input,
    code,
    ownerId: userId,
    createdAt: now,
    updatedAt: now,
  }
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(reference)
    if (existing.exists) throw new Error('You already have a course with that code.')
    transaction.set(reference, document)
  })
  return { ...input, code, id: reference.id }
}

export async function updateUserCourse(
  userId: string,
  courseId: string,
  input: Pick<AppCourse, 'color' | 'level' | 'name'>,
): Promise<AppCourse> {
  const db = getTeamFirestore()
  const reference = db.collection(COURSES).doc(courseId)
  await db.runTransaction(async (transaction) => {
    const course = await transaction.get(reference)
    if (!course.exists || course.data()?.ownerId !== userId) {
      throw new Error('Course not found.')
    }
    transaction.update(reference, { ...input, updatedAt: new Date().toISOString() })
  })
  const course = await reference.get()
  return {
    code: String(course.data()?.code ?? ''),
    color: input.color,
    id: courseId,
    level: input.level,
    name: input.name,
  }
}

export async function deleteUserCourse(userId: string, courseId: string) {
  const db = getTeamFirestore()
  const reference = db.collection(COURSES).doc(courseId)
  const tasks = db
    .collection(TASKS)
    .where('ownerId', '==', userId)
    .where('courseId', '==', courseId)
  const events = db
    .collection(EVENTS)
    .where('ownerId', '==', userId)
    .where('courseId', '==', courseId)
  await db.runTransaction(async (transaction) => {
    const [course, linkedTasks, linkedEvents] = await Promise.all([
      transaction.get(reference),
      transaction.get(tasks),
      transaction.get(events),
    ])
    if (!course.exists || course.data()?.ownerId !== userId) {
      throw new Error('Course not found.')
    }
    if (!linkedTasks.empty || !linkedEvents.empty) {
      throw new Error(
        'Remove this course from linked tasks and events before deleting it.',
      )
    }
    transaction.delete(reference)
  })
}

export async function createUserTask(userId: string, input: AppTaskInput) {
  const db = getTeamFirestore()
  const reference = db.collection(TASKS).doc()
  return db.runTransaction(async (transaction) => {
    let taskInput = input
    if (input.courseId) {
      const course = await transaction.get(db.collection(COURSES).doc(input.courseId))
      if (!course.exists || course.data()?.ownerId !== userId) {
        throw new Error('Choose one of your courses.')
      }
      const level = course.data()!.level
      if (!['1000', '2000', '3000', '4000', 'graduate', 'independent'].includes(level))
        throw new Error(
          'That course has an invalid level. Update the course before adding a task.',
        )
      taskInput = { ...input, classLevel: level }
    }
    const score = calculateScore(taskInput)
    const now = new Date().toISOString()
    const taskData: FirestoreTaskDocument = {
      assignmentType: input.assignmentType,
      classLevel: taskInput.classLevel,
      estimatedMinutes: input.estimatedMinutes,
      title: input.title,
      ...(input.careerAlignment !== undefined
        ? { careerAlignment: input.careerAlignment }
        : {}),
      ...(input.consequence !== undefined ? { consequence: input.consequence } : {}),
      ...(input.courseId ? { courseId: input.courseId } : {}),
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
      ...(input.goalAlignment !== undefined
        ? { goalAlignment: input.goalAlignment }
        : {}),
      ...score,
      ownerId: userId,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    }
    transaction.create(reference, taskData)
    return taskFromSnapshot(reference.id, taskData)
  })
}

export async function createWorkflow(
  userId: string,
  plan: WorkflowPlan,
  replaceExisting = false,
) {
  const db = getTeamFirestore()
  if (plan.key) {
    if (plan.events.length + plan.tasks.length > 100)
      throw new PlanningError('The plan is too large.')
    const marker = db
      .collection('planningWorkflows')
      .doc(deterministicId(userId, plan.key))
    return db.runTransaction(async (transaction) => {
      const existing = await transaction.get(marker)
      if (existing.exists && !replaceExisting)
        throw new PlanningError(
          'This exam already has a saved plan. Review the replacement option in the exam planner to regenerate it.',
        )
      const old = existing.data()
      if (old && old.ownerId !== userId) throw new PlanningError('Plan not found.')
      const oldRefs = [
        ...(Array.isArray(old?.eventIds)
          ? old.eventIds.map((id: string) => db.collection(EVENTS).doc(id))
          : []),
        ...(Array.isArray(old?.taskIds)
          ? old.taskIds.map((id: string) => db.collection(TASKS).doc(id))
          : []),
      ]
      if (oldRefs.length > 100) throw new PlanningError('Stored plan is too large.')
      const snapshots = oldRefs.length ? await transaction.getAll(...oldRefs) : []
      for (const snapshot of snapshots)
        if (snapshot.exists && snapshot.data()?.ownerId !== userId)
          throw new PlanningError('Plan not found.')
      const now = new Date().toISOString()
      const eventRefs = plan.events.map(() => db.collection(EVENTS).doc())
      const taskRefs = plan.tasks.map(() => db.collection(TASKS).doc())
      for (const ref of oldRefs) transaction.delete(ref)
      for (const [index, event] of plan.events.entries())
        transaction.create(eventRefs[index], {
          ...event,
          flexible: isFlexibleStudyBlock(event),
          completed: false,
          ownerId: userId,
          source: 'manual',
          sourceKey: `workflow:${eventRefs[index].id}`,
          uid: `workflow-${eventRefs[index].id}`,
          createdAt: now,
          updatedAt: now,
        })
      for (const [index, task] of plan.tasks.entries())
        transaction.create(taskRefs[index], {
          ...task,
          ...calculateScore(task),
          ...(eventRefs[index] ? { calendarEventId: eventRefs[index].id } : {}),
          ownerId: userId,
          status: 'open',
          createdAt: now,
          updatedAt: now,
        })
      transaction.set(marker, {
        ownerId: userId,
        eventIds: eventRefs.map((ref) => ref.id),
        taskIds: taskRefs.map((ref) => ref.id),
        updatedAt: now,
      })
      return { eventsCreated: eventRefs.length, tasksCreated: taskRefs.length }
    })
  }
  const eventRefs = plan.events.map(() => db.collection(EVENTS).doc())
  const taskRefs = plan.tasks.map(() => db.collection(TASKS).doc())
  const now = new Date().toISOString()
  const eventWrites = plan.events.map((event, index) => ({
    event,
    reference: eventRefs[index],
  }))
  await commitInBatches(eventWrites, (batch, { event, reference }) => {
    const document: FirestoreCalendarEventDocument = {
      ...event,
      flexible: isFlexibleStudyBlock(event),
      completed: false,
      ownerId: userId,
      source: 'manual',
      sourceKey: `workflow:${reference.id}`,
      uid: `workflow-${reference.id}`,
      createdAt: now,
      updatedAt: now,
    }
    batch.set(reference, document)
  })

  const taskWrites = plan.tasks.map((task, index) => ({
    reference: taskRefs[index],
    task,
    calendarEventId:
      eventRefs.length === taskRefs.length ? eventRefs[index].id : undefined,
  }))
  await commitInBatches(taskWrites, (batch, { reference, task, calendarEventId }) => {
    const document: FirestoreTaskDocument = {
      ...task,
      ...calculateScore(task),
      ...(calendarEventId ? { calendarEventId } : {}),
      ownerId: userId,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    }
    batch.set(reference, document)
  })
  return { eventsCreated: eventRefs.length, tasksCreated: taskRefs.length }
}

async function syncAssignmentTasks(userId: string, events: AppCalendarEvent[]) {
  const assignments = events.filter((event) => event.kind === 'deadline')
  const existing = new Set<string>()
  const db = getTeamFirestore()
  for (let index = 0; index < assignments.length; index += 30) {
    const ids = assignments.slice(index, index + 30).map((event) => event.id)
    if (!ids.length) continue
    const result = await db
      .collection(TASKS)
      .where('ownerId', '==', userId)
      .where('calendarEventId', 'in', ids)
      .get()
    for (const task of result.docs) {
      if (typeof task.data().calendarEventId === 'string')
        existing.add(task.data().calendarEventId)
    }
  }

  const writes = assignments
    .filter((event) => !existing.has(event.id))
    .map((event) => {
      const reference = db
        .collection(TASKS)
        .doc(`calendar_${deterministicId(userId, event.id)}`)
      const task = taskDataFromCalendarAssignment(event)
      return { event, reference, taskData: task }
    })
  let created = 0
  for (const { event, reference, taskData } of writes) {
    created += await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(reference)
      if (existing.exists) return 0
      let classLevel = taskData.classLevel
      if (event.courseId) {
        const course = await transaction.get(db.collection(COURSES).doc(event.courseId))
        const level = course.data()?.level
        if (
          !course.exists ||
          course.data()?.ownerId !== userId ||
          !['1000', '2000', '3000', '4000', 'graduate', 'independent'].includes(level)
        )
          throw new Error('Choose a valid course before importing.')
        classLevel = level
      }
      transaction.create(reference, {
        ...taskData,
        classLevel,
        ...calculateScore({ ...taskData, classLevel }),
        ...(event.courseId ? { courseId: event.courseId } : {}),
        calendarEventId: event.id,
        ownerId: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      return 1
    })
  }
  return created
}

export async function importUserCalendar(
  userId: string,
  events: ParsedCalendarEvent[],
  source: 'ics-file' | 'ics-url',
  fallbackCourseId?: string,
) {
  const db = getTeamFirestore()
  let fallbackCourse: AppCourse | undefined
  if (fallbackCourseId) {
    const snapshot = await db.collection(COURSES).doc(fallbackCourseId).get()
    const data = snapshot.data()
    if (!snapshot.exists || data?.ownerId !== userId)
      throw new Error('Choose one of your courses.')
    fallbackCourse = {
      id: snapshot.id,
      code: data.code,
      name: data.name,
      color: data.color,
      level: data.level,
    }
  }
  const courses = await listUserCourses(userId)
  const courseByCode = new Map(
    courses.map((course) => [normalizedCourseCode(course.code), course]),
  )
  const courseForEvent = new Map<string, AppCourse>()
  for (const event of events) {
    const detected = detectCalendarCourse(event)
    if (!detected) {
      if (fallbackCourse)
        courseForEvent.set(`${event.uid}:${event.start}`, fallbackCourse)
      continue
    }
    let course = courseByCode.get(detected.code)
    if (!course) {
      const ref = db
        .collection(COURSES)
        .doc(`course_${deterministicId(userId, detected.code)}`)
      course = await db.runTransaction(async (transaction) => {
        const existing = await transaction.get(ref)
        if (existing.exists) {
          const data = existing.data()!
          if (data.ownerId !== userId) throw new Error('Course not found.')
          return {
            id: ref.id,
            code: data.code,
            name: data.name,
            color: data.color,
            level: data.level,
          } as AppCourse
        }
        const value: AppCourse = {
          ...detected,
          id: ref.id,
          name: detected.code,
          color: 'blue',
        }
        const { id: _id, ...document } = value
        void _id
        transaction.create(ref, {
          ...document,
          ownerId: userId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        return value
      })
      courseByCode.set(detected.code, course)
    }
    courseForEvent.set(`${event.uid}:${event.start}`, course)
  }
  const uniqueEvents = new Map(
    events.map((event) => [`${event.uid}:${event.start}`, event] as const),
  )
  const keyedEvents = [...uniqueEvents].map(([sourceKey, event]) => ({
    event,
    sourceKey,
  }))
  const existingKeys = new Set<string>()
  const existingEvents = new Map<string, AppCalendarEvent>()

  for (let index = 0; index < keyedEvents.length; index += 30) {
    const keys = keyedEvents.slice(index, index + 30).map(({ sourceKey }) => sourceKey)
    const result = await db
      .collection(EVENTS)
      .where('ownerId', '==', userId)
      .where('sourceKey', 'in', keys)
      .get()
    for (const snapshot of result.docs) {
      const sourceKey = snapshot.data().sourceKey
      if (typeof sourceKey !== 'string') continue
      existingKeys.add(sourceKey)
      existingEvents.set(sourceKey, eventFromSnapshot(snapshot.id, snapshot.data()))
    }
  }

  const newEvents = keyedEvents.filter(({ sourceKey }) => !existingKeys.has(sourceKey))
  const createdEvents = newEvents.map(({ event, sourceKey }) => {
    const reference = db
      .collection(EVENTS)
      .doc(`import_${deterministicId(userId, sourceKey)}`)
    return { event, reference, sourceKey }
  })
  let created = 0
  const imported = new Map(existingEvents)
  for (const { event, reference, sourceKey } of createdEvents) {
    const course = courseForEvent.get(sourceKey)
    const document: FirestoreCalendarEventDocument = {
      ...event,
      flexible: false,
      ...(course ? { courseId: course.id } : {}),
      ownerId: userId,
      source,
      sourceKey,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const saved = await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(reference)
      if (existing.exists) {
        if (existing.data()?.ownerId !== userId) throw new Error('Event not found.')
        return { created: 0, event: eventFromSnapshot(reference.id, existing.data()!) }
      }
      if (course) {
        const currentCourse = await transaction.get(db.collection(COURSES).doc(course.id))
        if (!currentCourse.exists || currentCourse.data()?.ownerId !== userId)
          throw new Error('Choose one of your courses.')
      }
      transaction.create(reference, document)
      return { created: 1, event: eventFromSnapshot(reference.id, document) }
    })
    created += saved.created
    imported.set(sourceKey, saved.event)
  }
  const tasksCreated = await syncAssignmentTasks(userId, [...imported.values()])
  return {
    created,
    duplicates: events.length - created,
    tasksCreated,
  }
}

export async function setUserTaskCompleted(
  userId: string,
  taskId: string,
  completed: boolean,
) {
  const db = getTeamFirestore()
  const taskRef = db.collection(TASKS).doc(taskId)
  await db.runTransaction(async (transaction) => {
    const task = await transaction.get(taskRef)
    if (!task.exists || task.data()?.ownerId !== userId)
      throw new Error('Task not found.')
    const calendarEventId = task.data()?.calendarEventId
    let eventRef
    let event
    if (typeof calendarEventId === 'string') {
      eventRef = db.collection(EVENTS).doc(calendarEventId)
      event = await transaction.get(eventRef)
    }
    transaction.update(taskRef, {
      status: completed ? 'done' : 'open',
      updatedAt: new Date().toISOString(),
    })
    if (eventRef && event?.exists && event.data()?.ownerId === userId) {
      transaction.update(eventRef, { completed, updatedAt: new Date().toISOString() })
    }
  })
  return { completed, id: taskId }
}

export async function setUserEventCompleted(
  userId: string,
  eventId: string,
  completed: boolean,
) {
  const db = getTeamFirestore()
  const eventRef = db.collection(EVENTS).doc(eventId)
  const linkedTasksQuery = db
    .collection(TASKS)
    .where('ownerId', '==', userId)
    .where('calendarEventId', '==', eventId)

  await db.runTransaction(async (transaction) => {
    const [event, linkedTasks] = await Promise.all([
      transaction.get(eventRef),
      transaction.get(linkedTasksQuery),
    ])
    if (!event.exists || event.data()?.ownerId !== userId)
      throw new Error('Event not found.')
    transaction.update(eventRef, { completed, updatedAt: new Date().toISOString() })
    for (const task of linkedTasks.docs) {
      transaction.update(task.ref, {
        status: completed ? 'done' : 'open',
        updatedAt: new Date().toISOString(),
      })
    }
  })
  return { completed, id: eventId }
}

export async function replanUserTasks(
  userId: string,
  window: 'fortnight' | 'week' = 'fortnight',
  now = new Date(),
) {
  const db = getTeamFirestore()
  const horizon =
    window === 'week' ? endOfPlanningWeek(now) : new Date(now.getTime() + 14 * 86_400_000)
  return db.runTransaction(async (transaction) => {
    const [eventResult, taskResult] = await Promise.all([
      transaction.get(
        db
          .collection(EVENTS)
          .where('ownerId', '==', userId)
          .where('end', '>', now.toISOString())
          .orderBy('end', 'asc')
          .limit(501),
      ),
      transaction.get(db.collection(TASKS).where('ownerId', '==', userId).limit(501)),
    ])
    if (eventResult.size > 500 || taskResult.size > 500)
      throw new Error('Too many records to safely replan. Use a smaller workload.')
    const events = eventResult.docs.map((snapshot) =>
      eventFromSnapshot(snapshot.id, snapshot.data()),
    )
    const focusIds = new Set(
      events.filter((event) => event.kind === 'study').map((event) => event.id),
    )
    const tasks = taskResult.docs
      .map((snapshot) => taskFromSnapshot(snapshot.id, snapshot.data()))
      .filter(
        (task) =>
          task.status !== 'done' &&
          !(task.calendarEventId && focusIds.has(task.calendarEventId)),
      )
      .sort((left, right) => {
        if (!left.dueDate) return right.dueDate ? 1 : right.score - left.score
        if (!right.dueDate) return -1
        return left.dueDate.localeCompare(right.dueDate) || right.score - left.score
      })
    const busy = events
      .filter((event) => !(isFlexibleStudyBlock(event) && event.completed))
      .map(
        (event) => [Date.parse(event.start), Date.parse(event.end)] as [number, number],
      )
      .filter(
        ([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end > start,
      )
    const allocations: Array<[number, number]> = []
    const starts: Array<{ id: string; plannedStart: string }> = []

    for (const task of tasks) {
      const duration = Math.max(30, Math.min(240, task.estimatedMinutes)) * 60_000
      const deadline = task.dueDate
        ? Math.min(Date.parse(task.dueDate), horizon.getTime())
        : horizon.getTime()
      let planned: number | undefined
      const day = new Date(now)
      day.setHours(0, 0, 0, 0)
      while (day.getTime() < deadline && !planned) {
        const windowStart = new Date(day)
        windowStart.setHours(8, 0, 0, 0)
        const windowEnd = new Date(day)
        windowEnd.setHours(20, 0, 0, 0)
        let cursor = Math.max(windowStart.getTime(), now.getTime())
        const end = Math.min(windowEnd.getTime(), deadline)
        const intervals = [...busy, ...allocations]
          .filter(([start, finish]) => finish > cursor && start < end)
          .sort((left, right) => left[0] - right[0])
        for (const [start, finish] of intervals) {
          if (start - cursor >= duration) break
          cursor = Math.max(cursor, finish)
        }
        if (end - cursor >= duration) planned = cursor
        else day.setDate(day.getDate() + 1)
      }
      if (planned) {
        allocations.push([planned, planned + duration + 30 * 60_000])
        starts.push({ id: task.id, plannedStart: new Date(planned).toISOString() })
      } else if (task.status === 'scheduled' || task.plannedStart !== undefined) {
        // In the same transaction, retire the previous allocation if it no longer fits.
        // Completed and calendar-linked study tasks were excluded above.
        transaction.update(db.collection(TASKS).doc(task.id), {
          plannedStart: FieldValue.delete(),
          status: 'open',
          updatedAt: new Date().toISOString(),
        })
      }
    }

    for (const { id, plannedStart } of starts) {
      transaction.update(db.collection(TASKS).doc(id), {
        plannedStart,
        status: 'scheduled',
        updatedAt: new Date().toISOString(),
      })
    }
    return starts
  })
}

export async function rescheduleUserFocus(
  userId: string,
  eventId: string,
  now = new Date(),
) {
  const db = getTeamFirestore()
  const ref = db.collection(EVENTS).doc(eventId)
  const query = db
    .collection(EVENTS)
    .where('ownerId', '==', userId)
    .where('end', '>', now.toISOString())
    .orderBy('end', 'asc')
    .limit(501)
  return db.runTransaction(async (transaction) => {
    const [snapshot, calendars, tasks] = await Promise.all([
      transaction.get(ref),
      transaction.get(query),
      transaction.get(db.collection(TASKS).where('ownerId', '==', userId).limit(501)),
    ])
    if (!snapshot.exists || snapshot.data()?.ownerId !== userId)
      throw new PlanningError('Study block not found.')
    if (calendars.size > 500 || tasks.size > 500)
      throw new PlanningError('Too many records to safely reschedule.')
    const target = eventFromSnapshot(snapshot.id, snapshot.data()!)
    const calendarEvents = calendars.docs.map((doc) =>
      eventFromSnapshot(doc.id, doc.data()),
    )
    const allocatedTasks = scheduledTaskEvents(
      tasks.docs.map((doc) => taskFromSnapshot(doc.id, doc.data())),
      new Set(calendarEvents.map((event) => event.id)),
    )
    const move = rescheduleFocusBlock(target, [...calendarEvents, ...allocatedTasks], now)
    const token = crypto.randomUUID()
    const undo = {
      token,
      previousStart: target.start,
      previousEnd: target.end,
      start: move.start,
      end: move.end,
    }
    transaction.update(ref, { ...move, focusMove: undo, updatedAt: now.toISOString() })
    for (const task of tasks.docs.filter((doc) => doc.data().calendarEventId === eventId))
      transaction.update(task.ref, {
        plannedStart: move.start,
        updatedAt: now.toISOString(),
      })
    return { eventId, token, previousStart: target.start, start: move.start }
  })
}

export async function undoUserFocus(userId: string, eventId: string, token: string) {
  const db = getTeamFirestore()
  const ref = db.collection(EVENTS).doc(eventId)
  await db.runTransaction(async (transaction) => {
    const [snapshot, tasks] = await Promise.all([
      transaction.get(ref),
      transaction.get(
        db
          .collection(TASKS)
          .where('ownerId', '==', userId)
          .where('calendarEventId', '==', eventId)
          .limit(101),
      ),
    ])
    if (!snapshot.exists || snapshot.data()?.ownerId !== userId)
      throw new PlanningError('Study block not found.')
    const data = snapshot.data()!,
      undo = data.focusMove
    if (!isFlexibleStudyBlock(eventFromSnapshot(snapshot.id, data)))
      throw new PlanningError('Only an explicitly flexible study block can be restored.')
    if (
      !undo ||
      undo.token !== token ||
      data.start !== undo.start ||
      data.end !== undo.end
    )
      throw new PlanningError('That reschedule can no longer be undone.')
    if (tasks.size > 100) throw new PlanningError('Too many linked tasks.')
    transaction.update(ref, {
      start: undo.previousStart,
      end: undo.previousEnd,
      focusMove: null,
      updatedAt: new Date().toISOString(),
    })
    for (const task of tasks.docs)
      transaction.update(task.ref, {
        plannedStart: undo.previousStart,
        updatedAt: new Date().toISOString(),
      })
  })
}
