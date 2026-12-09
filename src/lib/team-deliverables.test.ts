import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import type { AppUser } from './app-auth'
import { getTeamFirestore } from './firebase-admin'
import {
  addProjectMember,
  searchDirectory,
  createProjectDeliverable,
  createTeamProject,
  loadTeamProjectBoard,
  loadTeamWorkspace,
  setProjectDeliverableStatus,
  updateProjectDeliverable,
  updateTeamProject,
} from './team-deliverables'
const users: AppUser[] = []
const canonicalUsers: AppUser[] = []
const projects: string[] = []
function user(): AppUser {
  const id = crypto.randomUUID()
  const result: AppUser = {
    id,
    collection: 'users',
    email: `${id}@example.test`,
    name: `Synthetic ${id}`,
    username: `u_${id.replaceAll('-', '').slice(0, 20)}`,
    role: 'student',
  }
  users.push(result)
  return result
}
afterEach(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) return
  const db = getTeamFirestore()
  for (const id of projects.splice(0))
    await db.recursiveDelete(db.collection('teamProjects').doc(id))
  for (const u of users.splice(0))
    await db.recursiveDelete(
      db.collection('teamUserDirectory').doc(encodeURIComponent(u.id)),
    )
  for (const u of canonicalUsers.splice(0)) {
    await db.collection('users').doc(u.id).delete()
    await db.collection('usernames').doc(u.username).delete()
  }
})
const projectInput = {
  title: 'Synthetic proposal',
  description: 'No student data',
  finalDeadline: '2027-01-20T17:00:00.000Z',
}
const dueAt = '2027-01-17T17:00:00.000Z'
describe.skipIf(!process.env.FIRESTORE_EMULATOR_HOST)(
  'team repository authorization and allocation',
  () => {
    it('enforces owner/member/assignee/outsider boundaries and reloads allocation', async () => {
      const owner = user(),
        assignee = user(),
        peer = user(),
        outsider = user()
      for (const u of [owner, assignee, peer, outsider]) await loadTeamWorkspace(u)
      const project = await createTeamProject(owner, projectInput)
      projects.push(project.id)
      await addProjectMember(owner, project.id, assignee.username)
      await addProjectMember(owner, project.id, peer.username)
      const input = {
        title: 'Literature review',
        description: 'Read synthetic sources',
        assigneeId: assignee.id,
        dueAt,
      }
      const parent = await createProjectDeliverable(owner, project.id, input)
      const child = await createProjectDeliverable(owner, project.id, {
        ...input,
        title: 'Summary',
        parentDeliverableId: parent.id,
      })
      const board = await loadTeamProjectBoard(assignee.id, project.id)
      expect(board.members).toHaveLength(3)
      expect(board.deliverables.find((d) => d.id === child.id)).toMatchObject({
        parentTitle: input.title,
        assigneeId: assignee.id,
        description: input.description,
        dueAt,
      })
      expect(await loadTeamWorkspace(outsider)).toHaveLength(0)
      await expect(loadTeamProjectBoard(outsider.id, project.id)).rejects.toThrow(
        'not a member',
      )
      for (const actor of [assignee, peer, outsider]) {
        await expect(
          updateTeamProject(actor, project.id, {
            ...projectInput,
            title: 'Unauthorized',
          }),
        ).rejects.toThrow('Only the project owner')
        await expect(createProjectDeliverable(actor, project.id, input)).rejects.toThrow()
        await expect(
          updateProjectDeliverable(actor, project.id, parent.id, {
            ...input,
            title: 'Unauthorized',
          }),
        ).rejects.toThrow('Only the project owner')
      }
      await expect(addProjectMember(peer, project.id, outsider.username)).rejects.toThrow(
        'Only the project owner',
      )
      for (const actor of [peer, outsider])
        await expect(
          setProjectDeliverableStatus(actor, project.id, parent.id, 'done'),
        ).rejects.toThrow()
      await setProjectDeliverableStatus(assignee, project.id, parent.id, 'in-progress')
      await setProjectDeliverableStatus(owner, project.id, parent.id, 'done')
      const saved = await loadTeamProjectBoard(owner.id, project.id)
      expect(saved.project.title).toBe(projectInput.title)
      expect(saved.deliverables.find((d) => d.id === parent.id)).toMatchObject({
        title: input.title,
        status: 'done',
      })
    }, 30000)
    it('rejects cross-project parents/assignees, cycles, and invalid deadline changes transactionally', async () => {
      const owner = user(),
        foreignOwner = user()
      const project = await createTeamProject(owner, projectInput)
      projects.push(project.id)
      const foreign = await createTeamProject(foreignOwner, projectInput)
      projects.push(foreign.id)
      const input = { title: 'Methodology', description: '', assigneeId: owner.id, dueAt }
      const parent = await createProjectDeliverable(owner, project.id, input)
      const foreignParent = await createProjectDeliverable(foreignOwner, foreign.id, {
        ...input,
        assigneeId: foreignOwner.id,
      })
      await expect(
        createProjectDeliverable(owner, project.id, {
          ...input,
          assigneeId: foreignOwner.id,
        }),
      ).rejects.toThrow('current project collaborator')
      await expect(
        createProjectDeliverable(owner, project.id, {
          ...input,
          parentDeliverableId: foreignParent.id,
        }),
      ).rejects.toThrow('parent deliverable in this project')
      await expect(
        updateProjectDeliverable(owner, project.id, parent.id, {
          ...input,
          parentDeliverableId: parent.id,
        }),
      ).rejects.toThrow('own ancestor')
      await expect(
        createProjectDeliverable(owner, project.id, {
          ...input,
          dueAt: '2027-01-17T17:00:00.001Z',
        }),
      ).rejects.toThrow('72 hours')
      await expect(
        updateTeamProject(owner, project.id, {
          ...projectInput,
          finalDeadline: '2027-01-20T16:59:59.999Z',
        }),
      ).rejects.toThrow('72 hours')
      await expect(
        updateProjectDeliverable(owner, foreign.id, foreignParent.id, input),
      ).rejects.toThrow('Only the project owner')
      const board = await loadTeamProjectBoard(owner.id, project.id)
      expect(board.deliverables).toHaveLength(1)
      expect(board.project.finalDeadline).toBe(projectInput.finalDeadline)
      expect(board.deliverables[0].dueAt).toBe(dueAt)
    }, 30000)
    it('finds and adds an exact registered username before their first team workspace visit', async () => {
      const owner = user(),
        newcomer = { ...user(), username: `new_${crypto.randomUUID().slice(0, 12)}` }
      canonicalUsers.push(newcomer)
      const db = getTeamFirestore()
      await db
        .collection('users')
        .doc(newcomer.id)
        .set({ ...newcomer, authUid: newcomer.id })
      await db
        .collection('usernames')
        .doc(newcomer.username)
        .set({ profileId: newcomer.id })
      expect(
        (await db.collection('teamUserDirectory').doc(newcomer.id).get()).exists,
      ).toBe(false)
      const results = await searchDirectory(owner, newcomer.username)
      expect(results).toEqual([
        { id: newcomer.id, name: newcomer.name, username: newcomer.username },
      ])
      expect(JSON.stringify(results)).not.toContain(newcomer.email)
      const project = await createTeamProject(owner, projectInput)
      projects.push(project.id)
      await addProjectMember(owner, project.id, newcomer.username)
      expect((await loadTeamProjectBoard(newcomer.id, project.id)).members).toHaveLength(
        2,
      )
    }, 30000)

    it('supports legitimate owner edits, reassignment and enrolled name discovery', async () => {
      const owner = user(),
        teammate = user()
      await loadTeamWorkspace(teammate)
      expect(
        (await searchDirectory(owner, teammate.name)).map((entry) => entry.id),
      ).toContain(teammate.id)
      const project = await createTeamProject(owner, projectInput)
      projects.push(project.id)
      await addProjectMember(owner, project.id, teammate.username)
      const input = {
        title: 'Draft',
        description: 'Initial draft',
        assigneeId: owner.id,
        dueAt,
      }
      const item = await createProjectDeliverable(owner, project.id, input)
      await updateProjectDeliverable(owner, project.id, item.id, {
        ...input,
        title: 'Edited draft',
        description: 'Reassigned synthetic work',
        assigneeId: teammate.id,
      })
      await updateTeamProject(owner, project.id, {
        ...projectInput,
        title: 'Edited proposal',
      })
      const reloaded = await loadTeamProjectBoard(teammate.id, project.id)
      expect(reloaded.project.title).toBe('Edited proposal')
      expect(
        reloaded.deliverables.find((deliverable) => deliverable.id === item.id),
      ).toMatchObject({
        title: 'Edited draft',
        description: 'Reassigned synthetic work',
        assigneeId: teammate.id,
        dueAt,
      })
    }, 30000)
  },
)
