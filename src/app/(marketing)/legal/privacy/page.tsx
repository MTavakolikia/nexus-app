import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'How NEXUS collects, uses, stores and protects personal data, and the rights available to you.',
  path: '/legal/privacy',
})

const SECTIONS = [
  {
    title: '1. Who we are',
    body: 'NEXUS provides an engineering control plane that helps teams operate their services, deployments, observability and incidents. This policy explains how we handle personal data across the marketing site, the application and related communications.',
  },
  {
    title: '2. Information we collect',
    body: 'Account data (name, email, title, role), authentication data (hashed passwords, session metadata such as browser and IP), product usage data needed to operate the service, and any information you submit through forms such as contact or support requests.',
  },
  {
    title: '3. How we use information',
    body: 'To provide and secure the service, authenticate sessions, enforce authorization, respond to requests, diagnose incidents, improve the product, and meet legal obligations. We do not sell personal data.',
  },
  {
    title: '4. Legal bases',
    body: 'Where GDPR applies, we rely on performance of a contract (providing the service), legitimate interests (security and product improvement), consent (optional communications) and legal obligation (records we must retain).',
  },
  {
    title: '5. Cookies and sessions',
    body: 'The product uses a single HTTP-only session cookie to keep you signed in. It is SameSite=Lax and marked Secure in production. We do not use advertising cookies. Marketing pages may use essential preferences such as theme selection stored locally in your browser.',
  },
  {
    title: '6. Sharing',
    body: 'We share data only with infrastructure and email providers necessary to run the service, under contractual confidentiality, or when required by law. Enterprise deployments may keep all data in your own environment.',
  },
  {
    title: '7. Retention',
    body: 'Account data is retained while your account is active. Authentication tokens expire automatically. Audit records are retained for security and compliance. You may request deletion subject to legal retention requirements.',
  },
  {
    title: '8. Security',
    body: 'Passwords are hashed with scrypt, session tokens are hashed at rest, transport uses TLS in production, and access is enforced server-side with role-based permissions. See the Security page for the current controls.',
  },
  {
    title: '9. Your rights',
    body: 'Depending on your jurisdiction you may access, correct, export or delete your personal data, object to processing, or withdraw consent. Contact privacy@nexus.dev to exercise these rights.',
  },
  {
    title: '10. Changes',
    body: 'We may update this policy as the product evolves. Material changes will be announced in the application or by email before they take effect.',
  },
]

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-18">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Legal</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-[12.5px] text-muted-foreground">Last updated: December 2026</p>

      <div className="mt-8 space-y-7">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-[15px] font-semibold">{section.title}</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-border/70 bg-card/40 p-5 text-[13px] text-muted-foreground">
        Questions about this policy? Email{' '}
        <a href="mailto:privacy@nexus.dev" className="text-[var(--primary)] hover:underline">privacy@nexus.dev</a>{' '}
        or read our{' '}
        <Link href="/legal/terms" className="text-[var(--primary)] hover:underline">terms of service</Link>.
      </div>
    </article>
  )
}
