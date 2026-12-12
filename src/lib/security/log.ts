// Structured security logging with secret redaction.
//
// Logs are JSON so they can be shipped to a SIEM without a custom parser. We
// never log raw passwords, cookies, bearer tokens, API keys or full email
// addresses; identifiers are hashed before they reach this module.

type LogLevel = 'info' | 'warn' | 'error'

const SECRET_KEY = /(pass(word)?|token|secret|authorization|cookie|api[_-]?key|credential|session)/i
const MAX_STRING = 512

function redactValue(key: string, value: unknown, depth: number): unknown {
  if (SECRET_KEY.test(key)) return '[redacted]'
  if (value === null || value === undefined) return value
  if (typeof value === 'string') {
    const singleLine = value.replace(/[\r\n\t]+/g, ' ')
    return singleLine.length > MAX_STRING ? `${singleLine.slice(0, MAX_STRING)}…` : singleLine
  }
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (depth > 4) return '[truncated]'
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redactValue(key, item, depth + 1))
  if (typeof value === 'object') {
    const output: Record<string, unknown> = {}
    for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
      output[childKey] = redactValue(childKey, childValue, depth + 1)
    }
    return output
  }
  return '[unserialisable]'
}

export interface SecurityEvent {
  event: string
  level?: LogLevel
  requestId?: string
  route?: string
  method?: string
  ip?: string
  userId?: string
  outcome?: 'allowed' | 'denied' | 'error' | 'degraded'
  reason?: string
  [key: string]: unknown
}

function emit(level: LogLevel, event: SecurityEvent): void {
  const { level: _ignored, ...rest } = event
  const payload = {
    ts: new Date().toISOString(),
    type: 'security',
    level,
    ...(redactValue('event', rest, 0) as Record<string, unknown>),
  }
  const line = JSON.stringify(payload)
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.info(line)
}

export function securityLog(event: SecurityEvent): void {
  emit(event.level ?? 'warn', event)
}

export function securityInfo(event: SecurityEvent): void {
  emit('info', event)
}

export function securityWarn(event: SecurityEvent): void {
  emit('warn', event)
}

export function securityError(event: SecurityEvent): void {
  emit('error', event)
}

/** Never throws — logging must not take a request down. */
export function trySecurityLog(event: SecurityEvent): void {
  try {
    emit(event.level ?? 'warn', event)
  } catch {
    // Swallow logging failures; the caller's security decision still stands.
  }
}
