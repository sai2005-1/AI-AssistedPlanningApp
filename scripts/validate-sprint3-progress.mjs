#!/usr/bin/env node
// Structural validation cannot establish that tests, reviews, or claims are true.
import fs from 'node:fs'
import path from 'node:path'

const file = process.argv[2] || 'docs/sprint3/progress.json'
const errors = []
const check = (condition, message) => {
  if (!condition) errors.push(message)
}
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0
const list = (value) => Array.isArray(value) && value.length > 0
const implementations = new Set([
  'not_started',
  'partial',
  'in_progress',
  'blocked',
  'implemented',
  'verified',
])
const verifications = new Set([
  'not_run',
  'failed',
  'blocked',
  'local_checks_passed_review_pending',
  'passed',
])
const expected = [6, 6, 4, 4, 20, 15, 5, 10, 5, 5, 8, 7, 5]
let data
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'))
} catch (error) {
  console.error(`FAIL: ${error.message}`)
  process.exit(1)
}
const tasks = Array.isArray(data.tasks) ? data.tasks : []
const rubric = Array.isArray(data.rubric) ? data.rubric : []
const taskIds = new Set(tasks.map((task) => task.id))
const rubricIds = new Set(rubric.map((item) => item.id))
check(
  tasks.length > 0 && taskIds.size === tasks.length,
  'Tasks must be nonempty with unique IDs',
)
check(rubric.length === 13 && rubricIds.size === 13, 'Require 13 unique rubric criteria')
check(data.assignment?.total_points === 100, 'Assignment must total 100')
check(
  rubric.reduce((sum, item) => sum + item.max_points, 0) === 100,
  'Rubric must total 100',
)
check(
  /^[a-f0-9]{40}$/.test(data.repo?.audited_head_sha || ''),
  'Require full audited HEAD',
)
check(list(data.change_log), 'Require change log')
for (let index = 0; index < expected.length; index++) {
  const id = `R${String(index + 1).padStart(2, '0')}`
  check(
    rubric.find((item) => item.id === id)?.max_points === expected[index],
    `${id}: incorrect weight`,
  )
}
const evidence = (items, id) => {
  check(Array.isArray(items), `${id}: evidence must be an array`)
  for (const item of Array.isArray(items) ? items : []) {
    check(nonempty(item), `${id}: empty evidence`)
    if (nonempty(item) && !/^https:\/\//.test(item)) {
      check(
        !path.isAbsolute(item) && !item.split('/').includes('..'),
        `${id}: evidence must be repo-relative`,
      )
      check(fs.existsSync(item), `${id}: missing evidence ${item}`)
    }
  }
}
for (const task of tasks) {
  check(/^S3-\d{2}$/.test(task.id), `Invalid task ID ${task.id}`)
  for (const key of ['description', 'owner', 'proposed_lane', 'last_updated_on'])
    check(nonempty(task[key]), `${task.id}: missing ${key}`)
  check(
    ['A', 'B', 'C', 'D', 'E'].includes(task.proposed_lane),
    `${task.id}: invalid lane`,
  )
  check(['P1', 'P2', 'P3'].includes(task.priority), `${task.id}: invalid priority`)
  check([1, 2].includes(task.stage), `${task.id}: invalid stage`)
  check(
    Number.isFinite(task.estimated_hours) && task.estimated_hours >= 0,
    `${task.id}: invalid effort`,
  )
  check(
    list(task.acceptance_criteria) && task.acceptance_criteria.every(nonempty),
    `${task.id}: missing acceptance criteria`,
  )
  check(list(task.files), `${task.id}: missing file scope`)
  check(list(task.rubric_ids), `${task.id}: no criterion mapping`)
  check(
    implementations.has(task.implementation_status),
    `${task.id}: invalid implementation status`,
  )
  check(
    verifications.has(task.verification_status),
    `${task.id}: invalid verification status`,
  )
  for (const key of ['depends_on', 'github_issues', 'pull_requests', 'commits'])
    check(Array.isArray(task[key]), `${task.id}: ${key} must be an array`)
  for (const dep of task.depends_on || [])
    check(taskIds.has(dep) && dep !== task.id, `${task.id}: invalid dependency ${dep}`)
  for (const id of task.rubric_ids || []) {
    check(rubricIds.has(id), `${task.id}: unknown rubric ${id}`)
    check(
      rubric.find((item) => item.id === id)?.work_item_ids?.includes(task.id),
      `${task.id}: asymmetric mapping ${id}`,
    )
  }
  evidence(task.evidence, task.id)
  if (task.implementation_status === 'verified') {
    check(
      task.verification_status === 'passed' && list(task.evidence),
      `${task.id}: verified without passing evidence`,
    )
    check(
      task.owner !== 'unassigned' && (list(task.commits) || list(task.pull_requests)),
      `${task.id}: verified without owner and commit/PR`,
    )
    for (const id of task.depends_on || [])
      check(
        tasks.find((item) => item.id === id)?.implementation_status === 'verified',
        `${task.id}: dependency ${id} unverified`,
      )
  }
}
const visiting = new Set()
const visited = new Set()
function visit(id) {
  if (visiting.has(id)) {
    errors.push(`Dependency cycle at ${id}`)
    return
  }
  if (visited.has(id)) return
  visiting.add(id)
  for (const dep of tasks.find((task) => task.id === id)?.depends_on || [])
    if (taskIds.has(dep)) visit(dep)
  visiting.delete(id)
  visited.add(id)
}
for (const id of taskIds) visit(id)
for (const item of rubric) {
  check(item.points_awarded === null, `${item.id}: only instructor awards points`)
  check(implementations.has(item.status), `${item.id}: invalid status`)
  check(list(item.acceptance_criteria), `${item.id}: missing acceptance criteria`)
  check(list(item.work_item_ids), `${item.id}: unmapped criterion`)
  for (const id of item.work_item_ids || [])
    check(
      taskIds.has(id) &&
        tasks.find((task) => task.id === id)?.rubric_ids?.includes(item.id),
      `${item.id}: invalid/asymmetric task ${id}`,
    )
  evidence(item.evidence, item.id)
  if (item.status === 'verified') {
    check(list(item.evidence), `${item.id}: verified without evidence`)
    for (const id of item.work_item_ids || [])
      check(
        tasks.find((task) => task.id === id)?.implementation_status === 'verified',
        `${item.id}: mapped task ${id} unverified`,
      )
  }
}
try {
  const lines = fs.readFileSync(data.sprint.burndown_path, 'utf8').trim().split('\n')
  check(
    lines[0] ===
      'date,scope_hours,completed_verified_hours,remaining_hours,scope_change_hours,note',
    'Invalid burndown header',
  )
  let previous
  for (const line of lines.slice(1)) {
    const [date, scope, completed, remaining, delta, ...note] = line.split(',')
    check(
      /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= data.last_updated_on,
      'Invalid/future burndown date',
    )
    check(!previous || date > previous.date, 'Burndown dates must increase')
    check(
      [scope, completed, remaining, delta].every(
        (value) => value !== '' && Number.isFinite(Number(value)),
      ),
      'Non-numeric burndown value',
    )
    check(
      +scope >= 0 &&
        +completed >= 0 &&
        +remaining >= 0 &&
        Math.abs(+scope - +completed - +remaining) < 0.001,
      'Burndown arithmetic mismatch',
    )
    check(note.join(',').trim().length > 0, 'Burndown observation needs explanation')
    if (previous)
      check(
        Math.abs(+scope - previous.scope - +delta) < 0.001,
        'Unexplained burndown scope change',
      )
    else
      check(
        +scope === data.sprint.initial_remaining_hours &&
          +completed === 0 &&
          +delta === 0,
        'Initial observation must match proposed baseline',
      )
    previous = { date, scope: +scope }
  }
  check(lines.length > 1, 'Missing initial burndown observation')
  const stage2 = tasks.filter((task) => task.stage === 2)
  check(
    Math.abs(
      stage2.reduce((sum, task) => sum + task.estimated_hours, 0) -
        (previous?.scope ?? NaN),
    ) < 0.001,
    'Current task effort differs from burndown scope',
  )
  const verifiedHours = stage2
    .filter((task) => task.implementation_status === 'verified')
    .reduce((sum, task) => sum + task.estimated_hours, 0)
  const lastCompleted = Number(lines.at(-1).split(',')[2])
  check(
    Math.abs(lastCompleted - verifiedHours) < 0.001,
    'Burndown completion differs from verified tasks',
  )
} catch (error) {
  errors.push(`Burndown: ${error.message}`)
}
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`)
  process.exitCode = 1
} else {
  console.log(
    `OK: ${tasks.length} tasks, 13 criteria, 100 possible points; dependency, evidence and burndown checks passed. No rubric points awarded; claims require human review.`,
  )
}
