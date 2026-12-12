// HTTP boundary helpers: bounded body parsing, consistent JSON errors, request
// correlation IDs, pagination caps and request timeouts.

import type { NextResponse } from 'next/server'
import { NextResponse as NextResponseImpl } from 'next/server'
import type { ZodType } from 'zod'
import { securityConfig } from './config'
import { trySecurityLog } from './log'

export class PayloadTooLargeError extends Error {
  constructor(readonly maxBytes: number) {
    super(`Request body exceeds ${maxBytes} bytes`)
    this.name = 'PayloadTooLargeError'
  }
}

export class UnsupportedMediaTypeError extends Error {
  constructor() {
    super('Expected application/json')
    this.name = 'UnsupportedMediaTypeError'
  }
}

export class RequestTimeoutError extends Error {
  constructor(readonly label: string, readonly timeoutMs: number) {
    super(`${label} timed out after ${timeoutMs}ms`)
    this.name = 'RequestTimeoutError'
  }
}

export interface RequestContext {
  requestId: string
  ip: string
}

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{8,128}$/

/** Reuses a well-formed upstream request id or creates a fresh correlation id. */
export function getRequestId(request: Request): string {
  const supplied = request.headers.get('x-request-id')?.trim()
  if (supplied && REQUEST_ID_PATTERN.test(supplied)) return supplied
  return crypto.randomUUID()
}

function isJsonContentType(value: string | null): boolean {
  if (!value) return false
  const mediaType = value.split(';')[0]?.trim().toLowerCase() ?? ''
  return mediaType === 'application/json' || mediaType === 'text/json' || mediaType.endsWith('+json')
}

async function readLimitedText(request: Request, maxBytes: number): Promise<string> {
  const declaredLength = request.headers.get('content-length')
  if (declaredLength) {
    const length = Number(declaredLength)
    if (Number.isFinite(length) && length > maxBytes) throw new PayloadTooLargeError(maxBytes)
  }

  if (!request.body) return ''

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined)
        throw new PayloadTooLargeError(maxBytes)
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(merged)
}

/** Reads and parses a JSON body, enforcing a hard byte limit. */
export async function readJsonBody(
  request: Request,
  options: { maxBytes?: number; requireJsonContentType?: boolean } = {},
): Promise<unknown> {
  const maxBytes = options.maxBytes ?? securityConfig.http.jsonMaxBytes
  const requireJson = options.requireJsonContentType ?? true

  if (requireJson && !isJsonContentType(request.headers.get('content-type'))) {
    throw new UnsupportedMediaTypeError()
  }

  const text = await readLimitedText(request, maxBytes)
  if (!text.trim()) return null
  return JSON.parse(text)
}

export type JsonParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }

/**
 * Validates a JSON request against a Zod schema and returns a ready-made 400
 * response when the payload is invalid. The raw request body is never trusted.
 */
export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>,
  options: { maxBytes?: number; requireJsonContentType?: boolean } = {},
): Promise<JsonParseResult<T>> {
  let body: unknown
  try {
    body = await readJsonBody(request, options)
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return {
        ok: false,
        response: jsonError('Request body is too large.', 413, {
          'X-Request-Id': getRequestId(request),
        }),
      }
    }
    if (error instanceof UnsupportedMediaTypeError) {
      return {
        ok: false,
        response: jsonError('Content-Type must be application/json.', 415),
      }
    }
    return { ok: false, response: jsonError('Malformed JSON body.', 400) }
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors
    return {
      ok: false,
      response: jsonError('Invalid request payload.', 400, undefined, { issues }),
    }
  }

  return { ok: true, data: parsed.data }
}

export function jsonResponse<T>(
  data: T,
  init: { status?: number; headers?: Record<string, string> } = {},
): NextResponse {
  return NextResponseImpl.json(data, {
    status: init.status ?? 200,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...init.headers,
    },
  })
}

export function jsonError(
  message: string,
  status: number,
  headers?: Record<string, string>,
  extra?: Record<string, unknown>,
): NextResponse {
  return jsonResponse({ error: message, ...extra }, { status, headers })
}

/** Maps known exceptions to safe client responses; never leaks stack traces. */
export function handleApiError(error: unknown, request?: Request): NextResponse {
  const requestId = request ? getRequestId(request) : undefined
  if (error instanceof PayloadTooLargeError) {
    return jsonError('Request body is too large.', 413, requestId ? { 'X-Request-Id': requestId } : undefined)
  }
  if (error instanceof UnsupportedMediaTypeError) {
    return jsonError('Content-Type must be application/json.', 415)
  }
  if (error instanceof RequestTimeoutError) {
    trySecurityLog({
      event: 'request.timeout',
      level: 'error',
      requestId,
      outcome: 'error',
      reason: error.label,
    })
    return jsonError('The request took too long. Try again.', 504)
  }
  if (error instanceof SyntaxError) {
    return jsonError('Malformed JSON body.', 400)
  }
  trySecurityLog({
    event: 'request.unhandled_error',
    level: 'error',
    requestId,
    outcome: 'error',
    reason: error instanceof Error ? error.message : 'unknown',
  })
  return jsonError('Something went wrong. Try again.', 500)
}

/** Races a promise against a timeout so slow upstreams cannot pin a worker. */
export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  label = 'operation',
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new RequestTimeoutError(label, timeoutMs)), timeoutMs)
      }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export interface PageParams {
  limit: number
  offset: number
}

/** Parses limit/offset with hard caps so a client cannot request the whole DB. */
export function getPageParams(
  searchParams: URLSearchParams,
  options: { defaultLimit?: number; maxLimit?: number } = {},
): PageParams {
  const defaultLimit = options.defaultLimit ?? 50
  const maxLimit = Math.min(options.maxLimit ?? securityConfig.http.maxPageSize, securityConfig.http.maxPageSize)
  const rawLimit = Number(searchParams.get('limit'))
  const rawOffset = Number(searchParams.get('offset'))
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), maxLimit) : defaultLimit
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0
  return { limit, offset }
}

export function getBoundedInt(
  searchParams: URLSearchParams,
  name: string,
  defaultValue: number,
  min: number,
  max: number,
): number {
  const raw = Number(searchParams.get(name))
  if (!Number.isFinite(raw)) return defaultValue
  return Math.max(min, Math.min(Math.floor(raw), max))
}

export function assertUrlLength(request: Request): void {
  if (request.url.length > securityConfig.http.maxUrlLength) {
    throw new PayloadTooLargeError(securityConfig.http.maxUrlLength)
  }
}
