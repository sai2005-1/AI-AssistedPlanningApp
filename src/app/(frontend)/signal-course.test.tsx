// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ task: vi.fn(), move: vi.fn(), undo: vi.fn() }))
vi.mock('./actions', () => ({
  createTaskAction: mocks.task,
  rescheduleFocusAction: mocks.move,
  undoFocusAction: mocks.undo,
}))
vi.mock('./auth-actions', () => ({ logoutAction: vi.fn() }))
vi.mock('./team-deliverables', () => ({ default: () => null }))
vi.mock('./advisor-actions', () => ({ advisorChatAction: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
import { CalendarScreen, QuickAdd, TimeScreen } from './signal-app'
const courses = [
  {
    id: 'owned-course',
    code: 'MATH 1241',
    name: 'Calculus',
    level: '1000' as const,
    color: 'green' as const,
  },
]
it('offers imported courses in Quick Add and submits the selected owned course and level', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  mocks.task.mockResolvedValue({ ok: true, message: 'Saved' })
  try {
    await act(async () =>
      root.render(
        <QuickAdd courses={courses} onAdded={vi.fn()} onOpenAdvisor={vi.fn()} />,
      ),
    )
    await act(async () => {
      const input = host.querySelector('input')!
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!
      setter.call(input, 'Calculus homework 1 hour friday')
      input.dispatchEvent(new Event('input', { bubbles: true }))
      const select = host.querySelector('select')!
      select.value = 'owned-course'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await act(async () => {
      host
        .querySelector('form')!
        .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(mocks.task).toHaveBeenCalledWith(
      expect.objectContaining({ courseId: 'owned-course', classLevel: '1000' }),
    )
  } finally {
    await act(async () => root.unmount())
    host.remove()
  }
})
it('offers explicit course confirmation alongside calendar upload and URL import', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    await act(async () =>
      root.render(<CalendarScreen courses={courses} events={[]} onImported={vi.fn()} />),
    )
    expect(
      host.querySelector('select[name=courseId] option[value=owned-course]')?.textContent,
    ).toContain('Calculus')
    expect(host.textContent).toContain('ambiguous feeds')
    expect(host.querySelector('input[name=file]')).not.toBe(null)
    expect(host.querySelector('input[name=url]')).not.toBe(null)
  } finally {
    await act(async () => root.unmount())
  }
})

it('shows a detected conflict and supports reschedule followed by undo', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  const root = createRoot(host)
  const events = [
    {
      id: 'focus',
      title: 'Study',
      start: '2027-04-05T09:00:00Z',
      end: '2027-04-05T11:00:00Z',
      kind: 'study' as const,
      flexible: true,
      allDay: false,
      completed: false,
    },
    {
      id: 'exam',
      title: 'Exam',
      start: '2027-04-05T10:00:00Z',
      end: '2027-04-05T12:00:00Z',
      kind: 'deadline' as const,
      allDay: false,
      completed: false,
    },
  ]
  mocks.move.mockResolvedValue({
    ok: true,
    message: 'Moved focus',
    data: { eventId: 'focus', token: 'synthetic-token' },
  })
  mocks.undo.mockResolvedValue({ ok: true, message: 'Restored focus' })
  try {
    await act(async () =>
      root.render(
        <CalendarScreen courses={courses} events={events} onImported={vi.fn()} />,
      ),
    )
    expect(host.textContent).toContain('Calendar conflict')
    await act(async () =>
      [...host.querySelectorAll('button')]
        .find((b) => b.textContent === 'Auto-reschedule')!
        .click(),
    )
    expect(mocks.move).toHaveBeenCalledWith('focus')
    await act(async () =>
      [...host.querySelectorAll('button')]
        .find((b) => b.textContent === 'Undo reschedule')!
        .click(),
    )
    expect(mocks.undo).toHaveBeenCalledWith('focus', 'synthetic-token')
    expect(host.textContent).toContain('Restored focus')
  } finally {
    await act(async () => root.unmount())
  }
})
it('detects a study conflict with focus time stored on a task', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    const tasks = [
      {
        id: 'planned-task',
        title: 'Allocated task',
        status: 'scheduled' as const,
        plannedStart: '2027-04-05T10:00:00Z',
        estimatedMinutes: 60,
        academicValue: 60,
        assignmentType: 'project' as const,
        careerValue: 50,
        classLevel: '3000' as const,
        consequence: 60,
        goalAlignment: 50,
        neglectFactor: 30,
        score: 60,
        urgency: 60,
        workload: 25,
      },
    ]
    const events = [
      {
        id: 'study',
        title: 'Study',
        kind: 'study' as const,
        flexible: true,
        start: '2027-04-05T10:00:00Z',
        end: '2027-04-05T11:00:00Z',
        allDay: false,
        completed: false,
      },
    ]
    await act(async () =>
      root.render(
        <CalendarScreen
          courses={courses}
          events={events}
          tasks={tasks}
          onImported={vi.fn()}
        />,
      ),
    )
    expect(host.textContent).toContain('Calendar conflict')
    expect(
      [...host.querySelectorAll('button')].some(
        (button) => button.textContent === 'Auto-reschedule',
      ),
    ).toBe(true)
  } finally {
    await act(async () => root.unmount())
  }
})

it('counts a fixed exam as occupied time in the capacity forecast', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2027-04-05T08:00:00Z'))
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    const events = [
      {
        id: 'exam',
        title: 'Fixed exam',
        kind: 'deadline' as const,
        start: '2027-04-05T09:00:00Z',
        end: '2027-04-05T10:00:00Z',
        allDay: false,
        completed: false,
      },
    ]
    await act(async () =>
      root.render(<TimeScreen events={events} tasks={[]} onReplanned={vi.fn()} />),
    )
    expect(host.querySelector('.timeline-row')?.textContent).toContain('11h free')
  } finally {
    await act(async () => root.unmount())
    vi.useRealTimers()
  }
})

it('does not offer rescheduling for imported or legacy study-labelled commitments', async () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    const events = [
      {
        id: 'external',
        title: 'Required review seminar',
        kind: 'study' as const,
        start: '2027-04-05T09:00:00Z',
        end: '2027-04-05T10:00:00Z',
        allDay: false,
        completed: false,
      },
      {
        id: 'fixed-class',
        title: 'Class',
        kind: 'class' as const,
        start: '2027-04-05T09:00:00Z',
        end: '2027-04-05T10:00:00Z',
        allDay: false,
        completed: false,
      },
    ]
    await act(async () =>
      root.render(
        <CalendarScreen courses={courses} events={events} onImported={vi.fn()} />,
      ),
    )
    expect(
      [...host.querySelectorAll('button')].some(
        (button) => button.textContent === 'Auto-reschedule',
      ),
    ).toBe(false)
  } finally {
    await act(async () => root.unmount())
  }
})
