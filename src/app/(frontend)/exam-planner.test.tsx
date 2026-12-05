// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
const save = vi.hoisted(() => vi.fn())
vi.mock('./actions', () => ({ createWorkflowAction: save }))
import ExamPlanner from './exam-planner'
it('previews configured goals without saving and requires distinct approval for replacement', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  save.mockResolvedValue({ ok: true, message: 'Saved' })
  try {
    await act(async () => root.render(<ExamPlanner onSaved={vi.fn()} />))
    const date = new Date()
    date.setDate(date.getDate() + 20)
    host.querySelector<HTMLInputElement>('[name=name]')!.value = 'Systems'
    host.querySelector<HTMLInputElement>('[name=date]')!.value = date
      .toISOString()
      .slice(0, 10)
    host.querySelector<HTMLInputElement>('[name=topics]')!.value = 'Threads, Memory'
    await act(async () => {
      host
        .querySelector('form')!
        .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(save).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Active recall: Threads')
    expect(host.textContent).toContain('Mock review 2/2')
    const checkbox = host.querySelector<HTMLInputElement>('input[type=checkbox]')!
    await act(async () => checkbox.click())
    expect(host.textContent).toContain('completion states will be removed')
    const button = [...host.querySelectorAll('button')].find(
      (b) => b.textContent === 'Approve replacing exam plan',
    )!
    await act(async () => button.click())
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        workflow: 'exam',
        replaceExisting: true,
        prompt: expect.stringContaining('Topics: Threads, Memory'),
      }),
    )
  } finally {
    await act(async () => root.unmount())
    host.remove()
  }
})
