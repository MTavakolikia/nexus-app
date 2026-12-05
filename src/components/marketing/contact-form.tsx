'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AuthAlert } from '@/components/auth/auth-ui'

const TOPICS = [
  { value: 'general', label: 'General enquiry' },
  { value: 'demo', label: 'Book a demo' },
  { value: 'pricing', label: 'Pricing & plans' },
  { value: 'support', label: 'Technical support' },
  { value: 'security', label: 'Security report' },
]

export function ContactForm() {
  const search = useSearchParams()
  const initialTopic = TOPICS.some((t) => t.value === search.get('topic')) ? search.get('topic')! : 'general'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [topic, setTopic] = useState(initialTopic)
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, company, topic, message, website }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        const issue = json?.issues && typeof json.issues === 'object'
          ? (Object.values(json.issues).flat().find(Boolean) as string | undefined)
          : undefined
        setError(issue ?? (typeof json.error === 'string' ? json.error : 'Unable to send your message.'))
        return
      }
      setSent(true)
      setName('')
      setEmail('')
      setCompany('')
      setMessage('')
      toast.success('Message sent', { description: 'We typically reply within one business day.' })
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-border/70 bg-card/50 p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]">
          <Send className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-lg font-semibold">Thanks — message received</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          A member of the team will reply within one business day. For urgent security matters, email
          security@nexus.dev.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error && <AuthAlert>{error}</AuthAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name" className="mb-1.5 block text-[12.5px]">Name</Label>
          <Input id="contact-name" className="h-9 text-sm" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="contact-email" className="mb-1.5 block text-[12.5px]">Work email</Label>
          <Input id="contact-email" type="email" className="h-9 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-company" className="mb-1.5 block text-[12.5px]">Company <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="contact-company" className="h-9 text-sm" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="contact-topic" className="mb-1.5 block text-[12.5px]">Topic</Label>
          <select
            id="contact-topic"
            className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <Label htmlFor="contact-message" className="mb-1.5 block text-[12.5px]">How can we help?</Label>
        <Textarea
          id="contact-message"
          rows={5}
          className="text-sm"
          placeholder="Tell us about your team, your current stack and what you're trying to improve."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </div>
      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <Button type="submit" className="w-full gap-1.5" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {pending ? 'Sending…' : 'Send message'}
      </Button>
      <p className="text-center text-[10.5px] leading-relaxed text-muted-foreground">
        By submitting you agree to our privacy policy. We only use your details to reply.
      </p>
    </form>
  )
}
