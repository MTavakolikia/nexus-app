'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { KeyRound, Loader2, LogOut, Monitor, Save, ShieldCheck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useBootstrap } from '@/features/use-platform'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { AuthAlert, PasswordField } from '@/components/auth/auth-ui'
import { prettyRole } from '@/components/shell/app-shell'

interface SessionRow {
  id: string
  createdAt: string
  lastUsedAt: string
  expiresAt: string
  userAgent: string | null
  ip: string | null
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border/70 bg-card/50 p-5 ${className}`}>{children}</section>
}

function CardTitle({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-[var(--primary)]">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export function AccountSettings() {
  const { data: boot } = useBootstrap()
  const session = boot?.session
  const qc = useQueryClient()
  const router = useRouter()

  const [name, setName] = useState(session?.name ?? '')
  const [title, setTitle] = useState(session?.title ?? '')
  const [profilePending, setProfilePending] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordPending, setPasswordPending] = useState(false)

  const sessionsQuery = useQuery<{ sessions: SessionRow[] }>({
    queryKey: ['auth-sessions'],
    queryFn: async () => {
      const res = await fetch('/api/auth/sessions', { credentials: 'include' })
      if (!res.ok) throw new Error('Unable to load sessions')
      return res.json()
    },
  })

  if (!session) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted/30" />
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    setProfilePending(true)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, title }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Unable to save your profile')
      toast.success('Profile updated')
      qc.invalidateQueries({ queryKey: ['bootstrap'] })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save your profile')
    } finally {
      setProfilePending(false)
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault()
    setPasswordError(null)
    if (newPassword !== confirm) {
      setPasswordError('The new passwords do not match.')
      return
    }
    setPasswordPending(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Unable to change your password')
      setCurrentPassword('')
      setNewPassword('')
      setConfirm('')
      toast.success('Password changed', { description: 'All other sessions were signed out.' })
      sessionsQuery.refetch()
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Unable to change your password')
    } finally {
      setPasswordPending(false)
    }
  }

  async function revoke(id: string) {
    const res = await fetch(`/api/auth/sessions?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      toast.success('Session revoked')
      sessionsQuery.refetch()
    } else {
      toast.error('Could not revoke that session')
    }
  }

  async function signOutEverywhere() {
    const res = await fetch('/api/auth/sessions?all=1', { method: 'DELETE', credentials: 'include' })
    if (res.ok) {
      qc.clear()
      router.replace('/login')
      router.refresh()
    } else {
      toast.error('Could not sign out of all sessions')
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardTitle icon={UserRound} title="Profile" description="How your name appears across the workspace." />
        <form onSubmit={saveProfile} className="space-y-3.5">
          <div>
            <Label htmlFor="settings-name" className="mb-1.5 block text-[12.5px]">Full name</Label>
            <Input id="settings-name" className="h-9 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="settings-title" className="mb-1.5 block text-[12.5px]">Title</Label>
            <Input id="settings-title" className="h-9 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <Button type="submit" size="sm" className="gap-1.5" disabled={profilePending}>
            {profilePending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save profile
          </Button>
        </form>
      </Card>

      <Card>
        <CardTitle icon={ShieldCheck} title="Account" description="Identity, role and email verification state." />
        <dl className="space-y-2.5 text-[12.5px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate font-medium">{session.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Email status</dt>
            <dd>
              {session.emailVerified ? (
                <Badge variant="outline" className="border-[color-mix(in_oklch,var(--success)_45%,transparent)] text-[var(--success)]">
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline" className="border-[color-mix(in_oklch,var(--warning)_45%,transparent)] text-[var(--warning)]">
                  Unverified
                </Badge>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Role</dt>
            <dd className="font-mono text-[11px]">{session.role}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Permissions</dt>
            <dd className="font-mono text-[11px]">{session.permissions.length} server-enforced</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Display name</dt>
            <dd>{prettyRole(session.role)}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardTitle icon={KeyRound} title="Password" description="Changing your password signs out every other device." />
        <form onSubmit={changePassword} className="space-y-3.5">
          {passwordError && <AuthAlert>{passwordError}</AuthAlert>}
          <PasswordField
            label="Current password"
            name="current-password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <PasswordField
              label="New password"
              name="new-password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <PasswordField
              label="Confirm"
              name="confirm-password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>
          <Button type="submit" size="sm" className="gap-1.5" disabled={passwordPending}>
            {passwordPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
            Update password
          </Button>
        </form>
      </Card>

      <Card>
        <CardTitle icon={Monitor} title="Active sessions" description="Devices currently signed in to your account." />
        <div className="space-y-2">
          {sessionsQuery.isLoading && <div className="h-16 animate-pulse rounded-md bg-muted/40" />}
          {sessionsQuery.isError && <p className="text-[12px] text-[var(--destructive)]">Unable to load sessions.</p>}
          {sessionsQuery.data?.sessions.map((s) => (
            <div key={s.id} className="flex items-start justify-between gap-3 rounded-md border border-border/70 bg-muted/20 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium">{deviceLabel(s.userAgent)}</p>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                  Last used {new Date(s.lastUsedAt).toLocaleDateString()} · {s.ip ?? 'unknown IP'}
                </p>
              </div>
              <Button size="sm" variant="ghost" className="h-7 shrink-0 px-2 text-[11px]" onClick={() => revoke(s.id)}>
                Revoke
              </Button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-3 gap-1.5 text-[var(--destructive)]"
          onClick={signOutEverywhere}
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out everywhere
        </Button>
      </Card>
    </div>
  )
}

function deviceLabel(userAgent: string | null): string {
  if (!userAgent) return 'Unknown device'
  const browser = /Edg\//.test(userAgent)
    ? 'Edge'
    : /Chrome\//.test(userAgent)
      ? 'Chrome'
      : /Firefox\//.test(userAgent)
        ? 'Firefox'
        : /Safari\//.test(userAgent)
          ? 'Safari'
          : 'Browser'
  const os = /Windows/.test(userAgent)
    ? 'Windows'
    : /Mac OS X/.test(userAgent)
      ? 'macOS'
      : /Android/.test(userAgent)
        ? 'Android'
        : /iPhone|iPad/.test(userAgent)
          ? 'iOS'
          : /Linux/.test(userAgent)
            ? 'Linux'
            : ''
  return os ? `${browser} on ${os}` : browser
}
