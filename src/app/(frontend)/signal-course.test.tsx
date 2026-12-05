// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ task: vi.fn() }))
vi.mock('./actions', () => ({ createTaskAction: mocks.task }))
vi.mock('./auth-actions', () => ({ logoutAction: vi.fn() }))
vi.mock('./team-deliverables', () => ({ default: () => null }))
vi.mock('./advisor-actions', () => ({ advisorChatAction: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
import { CalendarScreen, QuickAdd } from './signal-app'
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
