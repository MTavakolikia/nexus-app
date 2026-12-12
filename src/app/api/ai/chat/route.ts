import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { authGate, clientIp } from '@/lib/api-auth'
import { getAiProvider, MockAiProvider } from '@/server/ai'
import type { AiChatResponse } from '@/lib/types'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { handleApiError, parseJsonBody, withTimeout } from '@/lib/security/http'
import { KeyedConcurrencyLimiter } from '@/lib/security/concurrency'
import { securityConfig } from '@/lib/security/config'

export const dynamic = 'force-dynamic'

const ChatSchema = z.object({
  message: z.string().trim().min(3).max(600),
  conversationId: z.string().min(1).max(64).optional(),
})

// Expensive upstream calls: cap per-user and globally inside this process.
const aiLimiter = new KeyedConcurrencyLimiter(
  securityConfig.concurrency.aiPerUser,
  securityConfig.concurrency.aiGlobal,
)

export async function POST(req: NextRequest) {
  try {
    const auth = await authGate('ai.use')
    if (!auth.ok) return auth.response
    const session = auth.session

    const limit = await enforcePolicy('ai.chat.user', { user: session.id, ip: clientIp(req) })
    if (!limit.allowed) return rateLimitResponse(limit, 'Too many assistant requests. Try again shortly.')

    const parsed = await parseJsonBody(req, ChatSchema, { maxBytes: 16 * 1024 })
    if (!parsed.ok) return parsed.response

    const release = aiLimiter.tryAcquire(session.id)
    if (!release) {
      return NextResponse.json(
        { error: 'Another assistant request is still running. Try again in a moment.' },
        { status: 429, headers: { 'Retry-After': '3', 'Cache-Control': 'no-store' } },
      )
    }

    try {
      const provider = getAiProvider()
      let result: AiChatResponse
      try {
        result = await withTimeout(
          provider.investigate(parsed.data.message),
          securityConfig.http.aiTimeoutMs,
          'ai.investigate',
        )
      } catch {
        // guaranteed demo resilience: deterministic investigator
        result = await withTimeout(
          new MockAiProvider().investigate(parsed.data.message),
          5_000,
          'ai.fallback',
        )
      }

      // Ownership check: a conversation id may only be appended to by its owner.
      let conversationId: string | undefined = result.conversationId
      if (parsed.data.conversationId) {
        const existing = await db.aIConversation.findFirst({
          where: { id: parsed.data.conversationId, userId: session.id },
          select: { id: true },
        })
        if (existing) conversationId = existing.id
      }
      if (!conversationId || !(await db.aIConversation.findFirst({ where: { id: conversationId, userId: session.id }, select: { id: true } }))) {
        const conv = await db.aIConversation.create({ data: { userId: session.id, title: parsed.data.message.slice(0, 60) } })
        conversationId = conv.id
      }

      await db.aIMessage.create({ data: { conversationId, role: 'user', content: parsed.data.message } })
      await db.aIMessage.create({
        data: {
          conversationId, role: 'assistant', content: result.answer,
          toolTrace: JSON.stringify(result.toolTrace), confidence: result.confidence,
          sources: JSON.stringify(result.sources), suggestedActions: JSON.stringify(result.suggestedActions),
        },
      })

      const org = await db.organization.findFirst()
      if (org) {
        await db.auditLog.create({
          data: {
            orgId: org.id, userId: session.id,
            userName: `${session.name} (AI)`, action: 'ai.investigation', targetType: 'conversation', targetId: conversationId,
            detail: `Tools: ${result.toolTrace.map((t) => t.tool).join(', ') || 'none'} · confidence ${(result.confidence * 100).toFixed(0)}%`,
          },
        })
      }

      return NextResponse.json(
        { ...result, conversationId, provider: provider.name },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    } finally {
      release()
    }
  } catch (error) {
    return handleApiError(error, req)
  }
}
