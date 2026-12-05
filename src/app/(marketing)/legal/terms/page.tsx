import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Service',
  description: 'The terms that govern your use of the NEXUS engineering control plane and this website.',
  path: '/legal/terms',
})

const SECTIONS = [
  {
    title: '1. Acceptance',
    body: 'By creating an account or using NEXUS you agree to these terms. If you use NEXUS on behalf of an organisation, you confirm you have authority to bind that organisation.',
  },
  {
    title: '2. Accounts',
    body: 'You are responsible for the accuracy of your account information, for safeguarding your credentials and for activity under your account. Notify us promptly of unauthorised access. We may suspend accounts that pose a security risk.',
  },
  {
    title: '3. Acceptable use',
    body: 'Do not attempt to access data you are not authorised to access, probe or disrupt the service, reverse engineer protected components, or use NEXUS to violate law or the rights of others.',
  },
  {
    title: '4. Customer data',
    body: 'You retain ownership of the data you submit. You grant us the limited rights needed to host, process and display it to provide the service. You are responsible for having the necessary rights to that data.',
  },
  {
    title: '5. AI outputs',
    body: 'The AI assistant produces suggestions grounded in your data, but outputs may be incomplete or incorrect. You remain responsible for decisions and actions taken based on them. The assistant does not perform writes without authorization.',
  },
  {
    title: '6. Service levels',
    body: 'Paid Enterprise plans may include a service level agreement. The demo and Starter tiers are provided as-is without uptime commitments. We may change or deprecate features with reasonable notice.',
  },
  {
    title: '7. Fees',
    body: 'Paid plans are billed according to the plan selected. Fees are exclusive of taxes. Except where required by law, fees are non-refundable. We may adjust pricing with advance notice before your next renewal.',
  },
  {
    title: '8. Termination',
    body: 'You may stop using the service at any time. We may terminate for material breach, non-payment or conduct that endangers the service. On termination, your right to use the service ends and data is handled per our retention policy.',
  },
  {
    title: '9. Disclaimers and liability',
    body: 'To the maximum extent permitted by law, the service is provided without warranties. Neither party is liable for indirect or consequential damages. Our aggregate liability is limited to the fees paid in the twelve months preceding the claim.',
  },
  {
    title: '10. Changes and governing law',
    body: 'We may update these terms and will announce material changes. Continued use after the effective date constitutes acceptance. These terms are governed by the laws applicable in the provider’s jurisdiction, without regard to conflict-of-law rules.',
  },
]

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-18">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Legal</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Terms of Service</h1>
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
        Questions about these terms? Email{' '}
        <a href="mailto:legal@nexus.dev" className="text-[var(--primary)] hover:underline">legal@nexus.dev</a>{' '}
        or read our{' '}
        <Link href="/legal/privacy" className="text-[var(--primary)] hover:underline">privacy policy</Link>.
      </div>
    </article>
  )
}
