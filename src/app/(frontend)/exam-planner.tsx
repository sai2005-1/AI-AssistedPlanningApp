'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { buildExamPlan, type WorkflowPlan } from '@/lib/workflow-planner'
import { createWorkflowAction } from './actions'

export default function ExamPlanner({ onSaved }: { onSaved: (message: string) => void }) {
  const [preview, setPreview] = useState<{ plan: WorkflowPlan; prompt: string }>()
  const [replace, setReplace] = useState(false)
  const [status, setStatus] = useState(
    'Preview ten study days and two final mock reviews before saving.',
  )
  const [pending, startTransition] = useTransition()
  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const prompt = `Exam: ${form.get('name')}\nDate: ${form.get('date')}\nHours/day: ${form.get('hours')}\nTopics: ${form.get('topics')}\nTime zone: ${form.get('timeZone')}`
    try {
      const plan = buildExamPlan(prompt)
      setPreview({ plan, prompt })
      setReplace(false)
      setStatus('Review the dates and goals, then approve saving.')
    } catch (error) {
      setPreview(undefined)
      setStatus(error instanceof Error ? error.message : 'Check the exam details.')
    }
  }
  function save() {
    if (!preview) return
    startTransition(async () => {
      try {
        const result = await createWorkflowAction({
          workflow: 'exam',
          prompt: preview.prompt,
          replaceExisting: replace,
        })
        setStatus(result.ok ? result.message : result.error)
        if (result.ok) {
          onSaved(result.message)
          setPreview(undefined)
        }
      } catch {
        setStatus(
          'The plan could not be saved. Refresh and check your calendar before trying again.',
        )
      }
    })
  }
  const inputClass =
    'rounded border border-[var(--line)] bg-[#0f1012] px-3 py-2 text-white'
  return (
    <details className="mx-4 my-3 rounded border border-[var(--line)] p-3 text-sm">
      <summary className="cursor-pointer">Configure exam study plan</summary>
      <form
        onSubmit={generate}
        onChange={() => {
          setPreview(undefined)
          setReplace(false)
          setStatus('Preview the updated exam before approving any changes.')
        }}
        className="mt-3 grid gap-3 sm:grid-cols-2"
      >
        <label className="grid gap-1">
          Exam name
          <input required name="name" maxLength={160} className={inputClass} />
        </label>
        <label className="grid gap-1">
          Exam date
          <input required name="date" type="date" className={inputClass} />
        </label>
        <label className="grid gap-1">
          Target hours per day
          <input
            required
            name="hours"
            type="number"
            min="0.5"
            max="8"
            step="0.5"
            defaultValue="2"
            className={inputClass}
          />
        </label>
        <label className="grid gap-1">
          Topics, separated by commas
          <input required name="topics" maxLength={2000} className={inputClass} />
        </label>
        <label className="grid gap-1">
          Time zone
          <input
            required
            name="timeZone"
            defaultValue={Intl.DateTimeFormat().resolvedOptions().timeZone}
            className={inputClass}
          />
        </label>
        <button
          disabled={pending}
          type="submit"
          className="rounded border border-[var(--line)] px-3 py-2"
        >
          Preview study plan
        </button>
      </form>
      <p role="status" className="my-3 text-xs text-[var(--muted)]">
        {status}
      </p>
      {preview && (
        <div className="grid gap-2">
          <p className="text-xs">
            Ten daily focus blocks, followed by two comprehensive mock reviews in the
            final 48 hours. Expand a block to see its micro-review goals.
          </p>
          {preview.plan.events.map((event) => (
            <details
              key={event.start}
              className="rounded border border-[var(--line)] p-2 text-xs"
            >
              <summary>
                {new Date(event.start).toLocaleString()} · {event.title}
              </summary>
              <ul className="mt-2 list-inside list-disc">
                {event.microReviews?.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          ))}
          <label className="flex gap-2 text-xs">
            <input
              type="checkbox"
              checked={replace}
              onChange={(event) => setReplace(event.target.checked)}
            />
            Replace any saved plan for this exam name and date. Its previous study blocks,
            tasks, and completion states will be removed.
          </label>
          <button
            type="button"
            disabled={pending}
            onClick={save}
            className="rounded bg-[var(--blue)] px-3 py-2"
          >
            {pending
              ? 'Saving…'
              : replace
                ? 'Approve replacing exam plan'
                : 'Approve saving study blocks'}
          </button>
        </div>
      )}
    </details>
  )
}
