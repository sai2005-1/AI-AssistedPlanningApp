import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  task: vi.fn(),
  complete: vi.fn(),
  event: vi.fn(),
  workflow: vi.fn(),
  project: vi.fn(),
  readCalendar: vi.fn(),
  importCalendar: vi.fn(),
}))
vi.mock('@/lib/app-auth', () => ({ requireAppUser: mocks.auth }))
vi.mock('@/lib/calendar-source', () => ({ readCalendarSource: mocks.readCalendar }))
vi.mock('@/lib/app-data', () => ({
  createUserTask: mocks.task,
  importUserCalendar: mocks.importCalendar,
  setUserTaskCompleted: mocks.complete,
  setUserEventCompleted: mocks.event,
  createWorkflow: mocks.workflow,
}))
vi.mock('@/lib/firebase-admin', () => ({
  FirestoreConfigurationError: class extends Error {},
}))
vi.mock('@/lib/team-deliverables', () => ({
  createTeamProject: mocks.project,
  TeamDataError: class extends Error {},
}))
import { createTeamProjectAction } from './team-actions'
import {
  createTaskAction,
  importCalendarAction,
  setTaskCompletedAction,
  setCalendarEventCompletedAction,
} from './actions'
beforeEach(() => {
  vi.resetAllMocks()
  mocks.auth.mockResolvedValue({ id: 'owner-a' })
  mocks.task.mockResolvedValue({ id: 'synthetic-task' })
})
const task = {
  title: 'Synthetic task',
  assignmentType: 'exam',
  classLevel: '3000',
  estimatedMinutes: 60,
}
describe('untrusted action boundary review', () => {
  it.each([
    null,
    42,
    [],
    { ...task, estimatedMinutes: NaN },
    { ...task, courseId: {} },
    { ...task, dueDate: '2027-02-30' },
    { ...task, ownerId: 'other-account' },
  ])('returns a structured validation error and never writes for %#', async (input) => {
    await expect(createTaskAction(input as never)).resolves.toMatchObject({ ok: false })
    expect(mocks.task).not.toHaveBeenCalled()
  })
  it.each([42, {}, []])(
    'rejects a non-string task identity %# without throwing',
    async (input) => {
      await expect(setTaskCompletedAction(input as never, true)).resolves.toMatchObject({
        ok: false,
      })
      expect(mocks.complete).not.toHaveBeenCalled()
    },
  )
  it.each([42, {}, []])(
    'rejects a non-string calendar identity %# before persistence',
    async (input) => {
      await expect(
        setCalendarEventCompletedAction(input as never, true),
      ).resolves.toMatchObject({ ok: false })
      expect(mocks.event).not.toHaveBeenCalled()
    },
  )
  it('rejects unsigned task creation and completion before a repository write', async () => {
    mocks.auth.mockResolvedValue(null)
    expect(await createTaskAction(task as never)).toMatchObject({ ok: false })
    expect(await setTaskCompletedAction('synthetic-task', true)).toMatchObject({
      ok: false,
    })
    expect(mocks.task).not.toHaveBeenCalled()
    expect(mocks.complete).not.toHaveBeenCalled()
  })
  it('derives task ownership from the session', async () => {
    expect(await createTaskAction(task as never)).toMatchObject({ ok: true })
    expect(mocks.task).toHaveBeenCalledWith(
      'owner-a',
      expect.objectContaining({ title: 'Synthetic task' }),
    )
  })
})

it('rejects impossible team submission dates before creating a project', async () => {
  const result = await createTeamProjectAction({
    title: 'Synthetic project',
    description: '',
    finalDeadline: '2027-02-30T17:00:00Z',
  })
  expect(result).toMatchObject({ ok: false })
  expect(mocks.project).not.toHaveBeenCalled()
})

it('rejects an RDATE-containing feed before persisting any earlier event', async () => {
  mocks.readCalendar.mockResolvedValue({
    source: 'ics-file',
    isCanvas: false,
    text: [
      'BEGIN:VCALENDAR',
      'BEGIN:VEVENT',
      'UID:first',
      'SUMMARY:Class',
      'DTSTART:20270405T090000Z',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'UID:second',
      'SUMMARY:Meeting',
      'DTSTART:20270405T100000Z',
      'RDATE:20270406T100000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n'),
  })
  expect(await importCalendarAction(new FormData())).toMatchObject({
    ok: false,
    error: expect.stringMatching(/RDATE.*expanded/i),
  })
  expect(mocks.importCalendar).not.toHaveBeenCalled()
})
