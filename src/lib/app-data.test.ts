import { afterEach, describe, expect, it, vi } from 'vitest'
import { DocumentReference, Query } from 'firebase-admin/firestore'

vi.mock('server-only', () => ({}))

import { parseICS } from './ics'
import { scheduledTaskEvents } from './focus-rescheduler'
import { buildExamPlan } from './workflow-planner'
import { getTeamFirestore } from './firebase-admin'
import {
  importUserCalendar,
  createWorkflow,
  rescheduleUserFocus,
  replanUserTasks,
  undoUserFocus,
  createUserCourse,
  createUserTask,
  deleteUserCourse,
  listUserCourses,
  listUserEvents,
  listUserTasks,
  setUserEventCompleted,
  setUserTaskCompleted,
  updateUserCourse,
} from './app-data'

const emulatorAvailable = Boolean(process.env.FIRESTORE_EMULATOR_HOST)
const testUserIds = [crypto.randomUUID(), crypto.randomUUID()]

async function clearOwnedRecords(collection: string, ownerId: string) {
  const db = getTeamFirestore()
  const records = await db.collection(collection).where('ownerId', '==', ownerId).get()
  const batch = db.batch()
  for (const record of records.docs) batch.delete(record.ref)
  if (!records.empty) await batch.commit()
}

describe.skipIf(!emulatorAvailable)('Firestore app-data repository', () => {
  afterEach(async () => {
    await Promise.all(
      testUserIds.flatMap((userId) => [
        clearOwnedRecords('tasks', userId),
        clearOwnedRecords('calendarEvents', userId),
        clearOwnedRecords('courses', userId),
        clearOwnedRecords('planningWorkflows', userId),
      ]),
    )
  })

  it('deduplicates calendar imports, syncs task completion, and isolates owners', async () => {
    const [ownerId, otherUserId] = testUserIds
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const event = {
      allDay: false,
      completed: false,
      end: new Date(Date.parse(start) + 60 * 60 * 1000).toISOString(),
      kind: 'deadline' as const,
      start,
      title: 'Systems exam',
      uid: `exam-${crypto.randomUUID()}`,
    }

    const firstImport = await importUserCalendar(ownerId, [event, event], 'ics-file')
    expect(firstImport).toMatchObject({ created: 1, duplicates: 1, tasksCreated: 1 })

    const repeatedImport = await importUserCalendar(ownerId, [event], 'ics-file')
    expect(repeatedImport).toMatchObject({ created: 0, duplicates: 1, tasksCreated: 0 })

    const tasks = await listUserTasks(ownerId)
    expect(tasks).toHaveLength(1)
    expect(tasks[0].calendarEventId).toBeTruthy()

    await expect(
      setUserEventCompleted(otherUserId, tasks[0].calendarEventId!, true),
    ).rejects.toThrow('Event not found.')
    await setUserEventCompleted(ownerId, tasks[0].calendarEventId!, true)

    expect((await listUserTasks(ownerId))[0].status).toBe('done')
    expect((await listUserEvents(ownerId, new Date(0).toISOString()))[0].completed).toBe(
      true,
    )
    expect(await listUserTasks(otherUserId)).toHaveLength(0)
  })

  it('creates, updates, and safely removes user-owned courses', async () => {
    const [ownerId, otherUserId] = testUserIds
    const input = {
      code: 'ITSC 3155',
      color: 'blue' as const,
      level: '3000' as const,
      name: 'Software Engineering',
    }

    const course = await createUserCourse(ownerId, input)
    expect(await listUserCourses(ownerId)).toEqual([course])
    expect(await listUserCourses(otherUserId)).toHaveLength(0)
    await expect(createUserCourse(ownerId, input)).rejects.toThrow(
      'already have a course',
    )

    const updated = await updateUserCourse(ownerId, course.id, {
      color: 'green',
      level: '4000',
      name: 'Advanced Software Engineering',
    })
    expect(updated).toMatchObject({
      code: 'ITSC 3155',
      color: 'green',
      level: '4000',
      name: 'Advanced Software Engineering',
    })

    await createUserTask(ownerId, {
      assignmentType: 'project',
      classLevel: '4000',
      courseId: course.id,
      estimatedMinutes: 90,
      title: 'Course project',
    })
    await expect(deleteUserCourse(ownerId, course.id)).rejects.toThrow(
      'linked tasks and events',
    )

    await clearOwnedRecords('tasks', ownerId)
    await deleteUserCourse(ownerId, course.id)
    expect(await listUserCourses(ownerId)).toHaveLength(0)
  })
  it('rejects foreign task/course mutations and foreign course association without changing records', async () => {
    const [ownerId, otherId] = testUserIds
    const course = await createUserCourse(ownerId, {
      code: 'CS 3000',
      name: 'Synthetic systems',
      level: '3000',
      color: 'blue',
    })
    const task = await createUserTask(ownerId, {
      title: 'Owned task',
      assignmentType: 'project',
      classLevel: '3000',
      courseId: course.id,
      estimatedMinutes: 60,
    })
    await expect(setUserTaskCompleted(otherId, task.id, true)).rejects.toThrow(
      'Task not found',
    )
    await expect(
      updateUserCourse(otherId, course.id, {
        name: 'Hijacked',
        level: '1000',
        color: 'gray',
      }),
    ).rejects.toThrow('Course not found')
    await expect(deleteUserCourse(otherId, course.id)).rejects.toThrow('Course not found')
    await expect(
      createUserTask(otherId, {
        title: 'Foreign course',
        assignmentType: 'exam',
        classLevel: '3000',
        courseId: course.id,
        estimatedMinutes: 60,
      }),
    ).rejects.toThrow()
    expect((await listUserTasks(ownerId))[0].status).toBe('open')
    expect((await listUserCourses(ownerId))[0].name).toBe('Synthetic systems')
    expect(await listUserEvents(otherId, new Date(0).toISOString())).toEqual([])
    expect(await listUserTasks(otherId)).toEqual([])
  })
  it('detects imported courses and links both deadlines and quick tasks with repeat-safe identities', async () => {
    const [ownerId, otherId] = testUserIds
    const start = '2027-02-10T14:00:00.000Z'
    const event = {
      uid: 'assignment-course-fixture',
      title: 'Lab due [ITSC 3155]',
      description: '',
      allDay: false,
      completed: false,
      kind: 'deadline' as const,
      start,
      end: '2027-02-10T15:00:00.000Z',
    }
    const results = await Promise.all([
      importUserCalendar(ownerId, [event], 'ics-file'),
      importUserCalendar(ownerId, [event], 'ics-file'),
    ])
    expect(results.reduce((sum, r) => sum + r.created, 0)).toBe(1)
    const courses = await listUserCourses(ownerId)
    expect(courses).toHaveLength(1)
    expect(courses[0]).toMatchObject({ code: 'ITSC 3155', level: '3000' })
    expect((await listUserEvents(ownerId, new Date(0).toISOString()))[0].courseId).toBe(
      courses[0].id,
    )
    const importedTask = (await listUserTasks(ownerId))[0]
    expect(importedTask).toMatchObject({ courseId: courses[0].id, classLevel: '3000' })
    await setUserTaskCompleted(ownerId, importedTask.id, true)
    await importUserCalendar(ownerId, [event], 'ics-file')
    expect((await listUserTasks(ownerId))[0].status).toBe('done')
    await createUserTask(ownerId, {
      title: 'Quick course task',
      courseId: courses[0].id,
      classLevel: '1000',
      assignmentType: 'project',
      estimatedMinutes: 60,
    })
    expect(
      (await listUserTasks(ownerId)).find((task) => task.title === 'Quick course task'),
    ).toMatchObject({ courseId: courses[0].id, classLevel: '3000' })
    expect(await listUserCourses(otherId)).toEqual([])
  }, 30000)
  it('lets an owner confirm ambiguous feed courses and rejects foreign confirmation', async () => {
    const [ownerId, otherId] = testUserIds
    const course = await createUserCourse(ownerId, {
      code: 'MATH 1241',
      name: 'Calculus',
      color: 'green',
      level: '1000',
    })
    const event = {
      uid: 'ambiguous-assignment',
      title: 'Homework due',
      allDay: false,
      completed: false,
      kind: 'deadline' as const,
      start: '2027-02-11T14:00:00.000Z',
      end: '2027-02-11T15:00:00.000Z',
    }
    await expect(
      importUserCalendar(otherId, [event], 'ics-file', course.id),
    ).rejects.toThrow('Choose one of your courses')
    expect(await listUserEvents(otherId, new Date(0).toISOString())).toEqual([])
    await importUserCalendar(ownerId, [event], 'ics-file', course.id)
    expect((await listUserTasks(ownerId))[0]).toMatchObject({
      courseId: course.id,
      classLevel: '1000',
    })
  })
  it('persists topic reviews, rejects duplicate exam generation, and replaces only after explicit approval', async () => {
    const [ownerId, otherId] = testUserIds
    const plan = buildExamPlan(
      'Exam: Systems midterm\nDate: 2027-04-20\nTopics: Threads, Memory',
      new Date('2027-04-01T00:00:00Z'),
    )
    expect(await createWorkflow(ownerId, plan)).toEqual({
      eventsCreated: 12,
      tasksCreated: 12,
    })
    await expect(createWorkflow(ownerId, plan)).rejects.toThrow(
      'already has a saved plan',
    )
    expect(
      (await listUserEvents(ownerId, new Date(0).toISOString()))[0].microReviews,
    ).toContain('Active recall: Threads')
    expect(await listUserTasks(otherId)).toHaveLength(0)
    expect(await createWorkflow(ownerId, plan, true)).toEqual({
      eventsCreated: 12,
      tasksCreated: 12,
    })
    expect(await listUserTasks(ownerId)).toHaveLength(12)
    expect(await listUserEvents(ownerId, new Date(0).toISOString())).toHaveLength(12)
  }, 30000)
  it('reschedules only owned study blocks and supports a single-use undo without moving hard events', async () => {
    const [ownerId, otherId] = testUserIds
    const events = [
      {
        uid: 'focus',
        title: 'Study',
        kind: 'study' as const,
        start: '2027-04-05T09:00:00.000Z',
        end: '2027-04-05T11:00:00.000Z',
        allDay: false,
        completed: false,
      },
      {
        uid: 'fixed',
        title: 'Exam',
        kind: 'deadline' as const,
        start: '2027-04-05T10:00:00.000Z',
        end: '2027-04-05T12:00:00.000Z',
        allDay: false,
        completed: false,
      },
    ]
    await importUserCalendar(ownerId, [events[1]], 'ics-file')
    await createWorkflow(ownerId, {
      events: [{ ...events[0], kind: 'study', flexible: true }],
      tasks: [],
      label: 'synthetic focus',
    })
    const records = await listUserEvents(ownerId, new Date(0).toISOString())
    const focus = records.find((event) => event.source === 'manual')!,
      hard = records.find((event) => event.uid === 'fixed')!
    const now = new Date('2027-04-05T08:00:00Z')
    await expect(rescheduleUserFocus(otherId, focus.id, now)).rejects.toThrow('not found')
    await expect(rescheduleUserFocus(ownerId, hard.id, now)).rejects.toThrow(
      'Only an unfinished explicitly flexible study',
    )
    const result = await rescheduleUserFocus(ownerId, focus.id, now)
    expect(result.start).toBe('2027-04-05T12:00:00.000Z')
    await expect(undoUserFocus(otherId, focus.id, result.token)).rejects.toThrow(
      'not found',
    )
    await undoUserFocus(ownerId, focus.id, result.token)
    await expect(undoUserFocus(ownerId, focus.id, result.token)).rejects.toThrow(
      'no longer',
    )
    const reloaded = await listUserEvents(ownerId, new Date(0).toISOString())
    expect(reloaded.find((event) => event.id === focus.id)?.start).toBe(focus.start)
    expect(reloaded.find((event) => event.id === hard.id)).toEqual(hard)
  }, 30000)
  it('keeps general replanning clear of ongoing events and hard deadlines', async () => {
    const [ownerId] = testUserIds
    const task = await createUserTask(ownerId, {
      title: 'Afternoon work',
      assignmentType: 'project',
      classLevel: '3000',
      estimatedMinutes: 60,
      dueDate: '2027-04-05T17:00:00.000Z',
    })
    await importUserCalendar(
      ownerId,
      [
        {
          uid: 'ongoing',
          title: 'Class',
          kind: 'class',
          start: '2027-04-05T08:00:00.000Z',
          end: '2027-04-05T10:00:00.000Z',
          allDay: false,
          completed: false,
        },
        {
          uid: 'exam-fixed',
          title: 'Exam',
          kind: 'deadline',
          start: '2027-04-05T10:00:00.000Z',
          end: '2027-04-05T12:00:00.000Z',
          allDay: false,
          completed: false,
        },
      ],
      'ics-file',
    )
    const before = await listUserEvents(ownerId, new Date(0).toISOString())
    const starts = await replanUserTasks(
      ownerId,
      'week',
      new Date('2027-04-05T09:00:00Z'),
    )
    expect(starts.find((start) => start.id === task.id)?.plannedStart).toBe(
      '2027-04-05T12:00:00.000Z',
    )
    expect(await listUserEvents(ownerId, new Date(0).toISOString())).toEqual(before)
  }, 30000)
  it('does not reschedule a calendar focus block into focus time already allocated on a task', async () => {
    const [ownerId] = testUserIds
    await importUserCalendar(
      ownerId,
      [
        {
          uid: 'review-fixed',
          title: 'Class',
          kind: 'class',
          start: '2027-04-05T09:00:00.000Z',
          end: '2027-04-05T10:00:00.000Z',
          allDay: false,
          completed: false,
        },
      ],
      'ics-file',
    )
    await createWorkflow(ownerId, {
      events: [
        {
          title: 'Study',
          kind: 'study',
          flexible: true,
          allDay: false,
          start: '2027-04-05T09:00:00.000Z',
          end: '2027-04-05T10:00:00.000Z',
        },
      ],
      tasks: [],
      label: 'synthetic focus',
    })
    const task = await createUserTask(ownerId, {
      title: 'Already allocated',
      assignmentType: 'project',
      classLevel: '3000',
      estimatedMinutes: 60,
    })
    await getTeamFirestore()
      .collection('tasks')
      .doc(task.id)
      .update({ status: 'scheduled', plannedStart: '2027-04-05T10:00:00.000Z' })
    const focus = (await listUserEvents(ownerId, new Date(0).toISOString())).find(
      (event) => event.source === 'manual',
    )!
    const moved = await rescheduleUserFocus(
      ownerId,
      focus.id,
      new Date('2027-04-05T08:00:00Z'),
    )
    expect(moved.start).toBe('2027-04-05T11:00:00.000Z')
    expect(
      (await listUserTasks(ownerId)).find((t) => t.id === task.id)?.plannedStart,
    ).toBe('2027-04-05T10:00:00.000Z')
  }, 30000)
  it('serializes course deletion with task creation so a checked course cannot disappear before save', async () => {
    const [ownerId] = testUserIds
    const db = getTeamFirestore()
    const course = await createUserCourse(ownerId, {
      code: 'RACE 3000',
      name: 'Synthetic concurrency',
      level: '3000',
      color: 'blue',
    })
    const path = `courses/${course.id}`
    let deletion: Promise<void> | undefined
    let started = false
    const startDeletion = () => {
      if (started) return
      started = true
      deletion = deleteUserCourse(ownerId, course.id)
      void deletion.catch(() => undefined)
    }
    const originalGet = DocumentReference.prototype.get
    const originalSet = DocumentReference.prototype.set
    const runTransaction = db.runTransaction.bind(db)
    const txSpy = vi
      .spyOn(db, 'runTransaction')
      .mockImplementation((operation, options) =>
        runTransaction(
          (transaction) =>
            operation(
              new Proxy(transaction, {
                get(target, key) {
                  if (key === 'get')
                    return async (reference: DocumentReference) => {
                      const snapshot = await target.get(reference)
                      if (reference.path === path) startDeletion()
                      return snapshot
                    }
                  const value = Reflect.get(target, key)
                  return typeof value === 'function' ? value.bind(target) : value
                },
              }),
            ),
          options,
        ),
      )
    const getSpy = vi
      .spyOn(DocumentReference.prototype, 'get')
      .mockImplementation(async function (this: DocumentReference) {
        const snapshot = await originalGet.call(this)
        if (this.path === path) startDeletion()
        return snapshot
      })
    const setSpy = vi
      .spyOn(DocumentReference.prototype, 'set')
      .mockImplementation(async function (
        this: DocumentReference,
        data: FirebaseFirestore.DocumentData,
      ) {
        if (this.parent.id === 'tasks' && deletion) await deletion.catch(() => undefined)
        return originalSet.call(this, data)
      })
    try {
      await createUserTask(ownerId, {
        title: 'Concurrent course task',
        assignmentType: 'project',
        classLevel: '3000',
        courseId: course.id,
        estimatedMinutes: 60,
      }).catch(() => undefined)
      expect(started).toBe(true)
      await deletion?.catch(() => undefined)
      const savedCourse = await db.collection('courses').doc(course.id).get()
      const tasks = await listUserTasks(ownerId)
      expect(
        savedCourse.exists || tasks.every((task) => task.courseId !== course.id),
      ).toBe(true)
    } finally {
      txSpy.mockRestore()
      getSpy.mockRestore()
      setSpy.mockRestore()
    }
  }, 30000)
  it('does not restore a completed task to scheduled during a concurrent general replan', async () => {
    const [ownerId] = testUserIds,
      db = getTeamFirestore()
    const task = await createUserTask(ownerId, {
      title: 'Concurrent completion',
      assignmentType: 'project',
      classLevel: '3000',
      estimatedMinutes: 60,
      dueDate: '2027-04-06T17:00:00Z',
    })
    let completion: Promise<{ completed: boolean; id: string }> | undefined
    const afterRead = (snapshot: { docs?: Array<{ id: string }> }) => {
      if (!completion && snapshot.docs?.some((doc) => doc.id === task.id)) {
        completion = setUserTaskCompleted(ownerId, task.id, true)
        void completion.catch(() => undefined)
      }
    }
    const get = Query.prototype.get
    const querySpy = vi.spyOn(Query.prototype, 'get').mockImplementation(async function (
      this: Query,
    ) {
      const snapshot = await get.call(this)
      afterRead(snapshot)
      return snapshot
    })
    const runTransaction = db.runTransaction.bind(db)
    const txSpy = vi
      .spyOn(db, 'runTransaction')
      .mockImplementation((operation, options) =>
        runTransaction(
          (transaction) =>
            operation(
              new Proxy(transaction, {
                get(target, key) {
                  if (key === 'get')
                    return async (reference: DocumentReference) => {
                      const snapshot = await target.get(reference)
                      afterRead(snapshot as unknown as { docs?: Array<{ id: string }> })
                      return snapshot
                    }
                  const value = Reflect.get(target, key)
                  return typeof value === 'function' ? value.bind(target) : value
                },
              }),
            ),
          options,
        ),
      )
    const batch = db.batch.bind(db)
    const batchSpy = vi.spyOn(db, 'batch').mockImplementation(() => {
      const writes = batch(),
        commit = writes.commit.bind(writes)
      writes.commit = async () => {
        await completion
        return commit()
      }
      return writes
    })
    try {
      await replanUserTasks(ownerId, 'week', new Date('2027-04-05T08:00:00Z'))
      expect(completion).toBeDefined()
      await completion
      expect((await listUserTasks(ownerId)).find((t) => t.id === task.id)?.status).toBe(
        'done',
      )
    } finally {
      querySpy.mockRestore()
      txSpy.mockRestore()
      batchSpy.mockRestore()
    }
  }, 30000)
  it.each(['expired', 'no-space'])(
    'clears obsolete allocation when replanning a scheduled task with %s',
    async (reason) => {
      const [ownerId, otherId] = testUserIds
      const db = getTeamFirestore()
      const input = {
        title: 'Previously allocated',
        assignmentType: 'project' as const,
        classLevel: '3000' as const,
        estimatedMinutes: 60,
      }
      const task = await createUserTask(ownerId, {
        ...input,
        dueDate:
          reason === 'expired' ? '2027-04-05T07:00:00.000Z' : '2027-04-05T17:00:00.000Z',
      })
      const completed = await createUserTask(ownerId, input)
      const foreign = await createUserTask(otherId, input)
      const oldStart = '2027-04-05T08:00:00.000Z'
      await db
        .collection('tasks')
        .doc(task.id)
        .update({ status: 'scheduled', plannedStart: oldStart })
      await db
        .collection('tasks')
        .doc(completed.id)
        .update({ status: 'done', plannedStart: oldStart })
      await db
        .collection('tasks')
        .doc(foreign.id)
        .update({ status: 'scheduled', plannedStart: oldStart })
      if (reason === 'no-space')
        await importUserCalendar(
          ownerId,
          [
            {
              uid: 'full-day',
              title: 'Fixed class',
              kind: 'class',
              start: '2027-04-05T08:00:00.000Z',
              end: '2027-04-05T20:00:00.000Z',
              allDay: false,
              completed: false,
            },
          ],
          'ics-file',
        )
      const next =
        reason === 'expired'
          ? await createUserTask(ownerId, {
              ...input,
              title: 'New allocation',
              dueDate: '2027-04-05T17:00:00.000Z',
            })
          : undefined
      const starts = await replanUserTasks(ownerId, 'week', new Date(oldStart))
      const saved = (await db.collection('tasks').doc(task.id).get()).data()!
      expect(saved.status).toBe('open')
      expect(saved).not.toHaveProperty('plannedStart')
      const tasks = await listUserTasks(ownerId)
      expect(
        scheduledTaskEvents(
          tasks.filter((item) => item.id === task.id),
          new Set(),
        ),
      ).toEqual([])
      if (next)
        expect(starts.find((item) => item.id === next.id)?.plannedStart).toBe(oldStart)
      else expect(starts).toEqual([])
      expect((await db.collection('tasks').doc(completed.id).get()).data()).toMatchObject(
        { status: 'done', plannedStart: oldStart },
      )
      expect((await db.collection('tasks').doc(foreign.id).get()).data()).toMatchObject({
        status: 'scheduled',
        plannedStart: oldStart,
      })
    },
    30000,
  )
  it('refuses to move imported external commitments inferred as study from their title', async () => {
    const [ownerId] = testUserIds
    const parsed = parseICS(
      [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'UID:external-review',
        'SUMMARY:Mandatory review seminar',
        'DTSTART:20270405T090000Z',
        'DTEND:20270405T100000Z',
        'END:VEVENT',
        'BEGIN:VEVENT',
        'UID:external-class',
        'SUMMARY:Class',
        'DTSTART:20270405T090000Z',
        'DTEND:20270405T100000Z',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
    )
    expect(parsed[0].kind).toBe('study')
    await importUserCalendar(ownerId, parsed, 'ics-file')
    const before = await listUserEvents(ownerId, new Date(0).toISOString())
    const target = before.find((item) => item.uid === 'external-review')!
    await expect(
      rescheduleUserFocus(ownerId, target.id, new Date('2027-04-05T08:00:00Z')),
    ).rejects.toThrow('explicitly flexible')
    expect(await listUserEvents(ownerId, new Date(0).toISOString())).toEqual(before)
  }, 30000)

  it('does not trust import flexibility or legacy undo metadata', async () => {
    const [ownerId] = testUserIds
    await importUserCalendar(
      ownerId,
      [
        {
          uid: 'forged-flexibility',
          title: 'Study',
          kind: 'study',
          flexible: true,
          allDay: false,
          completed: false,
          start: '2027-04-05T09:00:00.000Z',
          end: '2027-04-05T10:00:00.000Z',
        },
      ],
      'ics-url',
    )
    const event = (await listUserEvents(ownerId, new Date(0).toISOString()))[0]
    expect(event.flexible).toBe(false)
    const ref = getTeamFirestore().collection('calendarEvents').doc(event.id)
    expect((await ref.get()).data()?.flexible).toBe(false)
    await ref.update({
      flexible: true,
      focusMove: {
        token: 'synthetic-old-token',
        start: event.start,
        end: event.end,
        previousStart: '2027-04-05T08:00:00.000Z',
        previousEnd: event.start,
      },
    })
    const before = (await ref.get()).data()
    await expect(undoUserFocus(ownerId, event.id, 'synthetic-old-token')).rejects.toThrow(
      'explicitly flexible',
    )
    expect((await ref.get()).data()).toEqual(before)
  }, 30000)
})
