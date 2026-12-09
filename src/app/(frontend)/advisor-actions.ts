'use server'

import { requireAppUser } from '../../lib/app-auth'
import { validateChatRequest, type ChatResult } from '../../lib/advisor-chat'
import { generateAdvisorReply } from '../../lib/gemini'
import { takeAdvisorQuota } from '../../lib/advisor-quota'

export async function advisorChatAction(input: unknown): Promise<ChatResult> {
  try {
    const user = await requireAppUser()
    if (!user) return { ok: false, code: 'auth', error: 'Sign in to chat with Signal.' }
    const request = validateChatRequest(input)
    if (!request)
      return {
        ok: false,
        code: 'input',
        error:
          'Enter a question of 1–4,000 characters with at most six recent conversation turns (12,000 characters total).',
      }
    if (!(await takeAdvisorQuota(user.id))) {
      return {
        ok: false,
        code: 'quota',
        error: 'Too many chat requests. Wait a minute, or use local commands.',
      }
    }
    return await generateAdvisorReply(request)
  } catch {
    return {
      ok: false,
      code: 'service',
      error: 'Signal could not complete the request. Try again, or use local commands.',
    }
  }
}
