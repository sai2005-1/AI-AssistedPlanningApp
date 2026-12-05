import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { getTeamFirestore } from './firebase-admin'
import {
  importUserCalendar,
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
})
