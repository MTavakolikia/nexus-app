import { NextRequest } from 'next/server'
import { currentSnapshot, startSimulation } from '@/server/deploy-engine'
import { getSession } from '@/lib/session'
import { clientIp } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { ConcurrencyLimiter } from '@/lib/security/concurrency'
import { securityConfig } from '@/lib/security/config'

export const dynamic = 'force-dynamic'

// Cap concurrent live streams so a client cannot hold every worker open.
const streamLimiter = new ConcurrencyLimiter(securityConfig.concurrency.streamsGlobal)

// SSE stream of live deployment state (ADR-004). Falls back to polling in the client.
export async function GET(req: NextRequest, { params }: { params: Promise<{ ref: string }> }) {
  const session = await getSession()
  if (!session) return new Response('authentication required', { status: 401 })

  const limit = await enforcePolicy('deployments.stream.user', { user: session.id, ip: clientIp(req) })
  if (!limit.allowed) return rateLimitResponse(limit)

  const release = streamLimiter.tryAcquire()
  if (!release) {
    return new Response(JSON.stringify({ error: 'Too many live streams. Try again shortly.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '5', 'Cache-Control': 'no-store' },
    })
  }

  const { ref } = await params
  const dep = await import('@/lib/db').then(({ db }) => db.deployment.findUnique({ where: { ref } }))
  if (!dep) {
    release()
    return new Response('not found', { status: 404 })
  }
  startSimulation(dep.id)

  const encoder = new TextEncoder()
  let closed = false
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        if (closed) return
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
      }
      let ticks = 0
      const timer = setInterval(async () => {
        if (closed) return
        try {
          const snap = await currentSnapshot(dep.id)
          if (!snap) { send('error', { message: 'deployment vanished' }); return cleanup() }
          send('tick', snap)
          if (snap.done || ++ticks > 90) { send('end', snap); cleanup() }
        } catch {
          send('error', { message: 'stream error' })
          cleanup()
        }
      }, 1200)
      const cleanup = () => {
        if (closed) return
        closed = true
        clearInterval(timer)
        release()
        try { controller.close() } catch { /* already closed */ }
      }
      // abort on client disconnect
      req.signal.addEventListener('abort', cleanup)
    },
    cancel() {
      closed = true
      release()
    },
  })
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
