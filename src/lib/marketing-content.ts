import {
  Activity, Bot, Boxes, Flag, Gauge, GitBranch, Network, Rocket,
  ShieldCheck, Siren, TrendingUp, Workflow, Lock, Users, Layers,
  Sparkles, LineChart, FileText,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface Module {
  key: string
  title: string
  description: string
  icon: LucideIcon
  href: string
  bullets: string[]
}

export const MODULES: Module[] = [
  {
    key: 'services',
    title: 'Service catalog',
    description: 'A living map of every service, owner, dependency and SLO.',
    icon: Boxes,
    href: '/features#delivery',
    bullets: ['Ownership and on-call', 'Dependency graph', 'Tier and lifecycle'],
  },
  {
    key: 'deployments',
    title: 'Deployment center',
    description: 'Every pipeline, stage and rollback with full context.',
    icon: Rocket,
    href: '/features#delivery',
    bullets: ['Live pipeline stages', 'One-click rollback', 'Bundle and version diffs'],
  },
  {
    key: 'observability',
    title: 'Observability',
    description: 'Metrics, logs and traces correlated to the change that caused them.',
    icon: Activity,
    href: '/features#observability',
    bullets: ['RED and USE metrics', 'Log search', 'Distributed traces'],
  },
  {
    key: 'performance',
    title: 'Web performance',
    description: 'Core Web Vitals on real user data, tied to releases.',
    icon: Gauge,
    href: '/features#observability',
    bullets: ['LCP, INP, CLS', 'Regression detection', 'Route-level budgets'],
  },
  {
    key: 'incidents',
    title: 'Incident response',
    description: 'Declare, coordinate and resolve with an automatic timeline.',
    icon: Siren,
    href: '/features#reliability',
    bullets: ['Severity workflows', 'Live timeline', 'Generated postmortems'],
  },
  {
    key: 'flags',
    title: 'Feature flags',
    description: 'Progressive delivery with audits and guardrails.',
    icon: Flag,
    href: '/features#delivery',
    bullets: ['Percentage rollouts', 'Environment scopes', 'Full audit trail'],
  },
  {
    key: 'assistant',
    title: 'AI assistant',
    description: 'Ask why something broke and get an answer with citations.',
    icon: Bot,
    href: '/features#ai',
    bullets: ['Root-cause investigations', 'Cited evidence', 'Runbook-aware answers'],
  },
  {
    key: 'security',
    title: 'Security posture',
    description: 'Vulnerabilities, audit logs and access reviews in one view.',
    icon: ShieldCheck,
    href: '/features#security',
    bullets: ['CVE tracking', 'RBAC matrix', 'Immutable audit log'],
  },
  {
    key: 'productivity',
    title: 'Engineering analytics',
    description: 'DORA metrics and flow signals without micromanagement.',
    icon: TrendingUp,
    href: '/features#reliability',
    bullets: ['Deploy frequency', 'Lead time', 'MTTR trends'],
  },
]

export interface FeatureGroup {
  id: string
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  features: { title: string; description: string; icon: LucideIcon }[]
}

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'delivery',
    eyebrow: 'Delivery',
    title: 'Ship changes with confidence, not guesswork',
    description:
      'Connect the catalog, pipeline and rollout controls so every change is attributable, reversible and visible to the people who own it.',
    icon: Rocket,
    features: [
      { title: 'Live pipeline stages', description: 'Watch build, test, deploy and verify stages stream in real time with duration and logs.', icon: Workflow },
      { title: 'Safe rollbacks', description: 'Roll back to any successful release without rewriting history. Every action is audited.', icon: GitBranch },
      { title: 'Progressive flags', description: 'Gate releases behind percentage rollouts and environment scopes before full exposure.', icon: Flag },
      { title: 'Ownership built in', description: 'Each service carries its team, on-call owner and tier so reviews route to the right people.', icon: Users },
      { title: 'Version and bundle diffs', description: 'See exactly which packages and assets changed between two deployments.', icon: Layers },
      { title: 'Change summaries', description: 'Human-readable intent attached to each deploy, searchable alongside incidents.', icon: FileText },
    ],
  },
  {
    id: 'observability',
    eyebrow: 'Observability',
    title: 'See what your customers see, before they tell you',
    description:
      'Metrics, logs, traces and real-user performance share the same service identity, so triage starts with context instead of a scavenger hunt.',
    icon: Activity,
    features: [
      { title: 'Correlated signals', description: 'Jump from a p95 spike to the trace, the log line and the deployment that introduced it.', icon: Activity },
      { title: 'Core Web Vitals', description: 'LCP, INP and CLS tracked per route on real devices, with budget alerts.', icon: Gauge },
      { title: 'Trace bottlenecks', description: 'Rank spans by contribution so you fix the slow call, not the loudest dashboard.', icon: Network },
      { title: 'Structured log search', description: 'Filter by service, level and time with sub-second results across the estate.', icon: FileText },
      { title: 'SLO tracking', description: 'Error budgets and burn rates per service, surfaced where the team already works.', icon: LineChart },
      { title: 'Regression detection', description: 'Flag performance and reliability regressions automatically after a release.', icon: TrendingUp },
    ],
  },
  {
    id: 'reliability',
    eyebrow: 'Reliability',
    title: 'Resolve incidents with a shared, cited timeline',
    description:
      'Declare an incident and NEXUS assembles the relevant deploys, metrics and runbooks. Resolution becomes a postmortem, not a blank page.',
    icon: Siren,
    features: [
      { title: 'Severity workflows', description: 'Structured states from investigating to resolved, with the right escalation at each step.', icon: Siren },
      { title: 'Automatic timelines', description: 'Deploys, flag changes and alerts appear in the incident as they happen.', icon: Activity },
      { title: 'Generated postmortems', description: 'A draft postmortem with impact, detection, cause and action items in one click.', icon: FileText },
      { title: 'DORA metrics', description: 'Deployment frequency, lead time, change failure rate and MTTR from real events.', icon: TrendingUp },
      { title: 'Runbook links', description: 'Attach the runbook to the alert so responders act instead of searching.', icon: FileText },
      { title: 'Service health score', description: 'A single score combining availability, latency, error budget and open incidents.', icon: Gauge },
    ],
  },
  {
    id: 'ai',
    eyebrow: 'AI assistant',
    title: 'An assistant that knows your system and shows its work',
    description:
      'NEXUS grounds answers in your catalog, deployments, metrics and docs — then cites the exact evidence so engineers can trust and verify it.',
    icon: Bot,
    features: [
      { title: 'Root-cause investigations', description: 'Ask “what broke checkout-api?” and get a ranked hypothesis with supporting evidence.', icon: Sparkles },
      { title: 'Cited responses', description: 'Every claim links back to a deployment, metric window or document chunk.', icon: FileText },
      { title: 'Runbook-aware answers', description: 'The assistant follows your written procedures instead of inventing them.', icon: FileText },
      { title: 'Conversation memory', description: 'Continue an investigation across messages with durable context.', icon: Bot },
      { title: 'Knowledge search', description: 'Search ADRs, postmortems and docs semantically from anywhere in the app.', icon: Layers },
      { title: 'Guardrailed actions', description: 'The assistant recommends; humans approve writes through RBAC-enforced APIs.', icon: ShieldCheck },
    ],
  },
  {
    id: 'security',
    eyebrow: 'Security',
    title: 'Authorization enforced at the server, visible in the UI',
    description:
      'Role-based access control, auditable sessions and a complete trail of who changed what — designed for teams that need to prove it.',
    icon: ShieldCheck,
    features: [
      { title: 'Server-enforced RBAC', description: 'Every write checks permissions on the server. The UI merely mirrors the decision.', icon: Lock },
      { title: 'Session management', description: 'HTTP-only cookies, hashed session tokens, expiry and per-device revocation.', icon: ShieldCheck },
      { title: 'Immutable audit log', description: 'Auth, flag, deploy and incident events recorded with actor, target and time.', icon: FileText },
      { title: 'Vulnerability tracking', description: 'CVE severity, affected services and remediation status in one queue.', icon: ShieldCheck },
      { title: 'Password hygiene', description: 'Scrypt hashing, strength policy, rate limiting and reset-token rotation.', icon: Lock },
      { title: 'Least privilege', description: 'Granular permissions from read-only to platform and security administration.', icon: Users },
    ],
  },
]

export interface PricingTier {
  name: string
  price: string
  cadence: string
  description: string
  cta: string
  href: string
  featured?: boolean
  features: string[]
}

export const PRICING_TIERS: PricingTier[] = [
  {
    name: 'Starter',
    price: '$0',
    cadence: 'forever',
    description: 'For individuals evaluating the control plane.',
    cta: 'Start free',
    href: '/signup',
    features: [
      '5 services',
      '1 environment',
      '7-day metric retention',
      'Community support',
      'Core service catalog',
    ],
  },
  {
    name: 'Team',
    price: '$29',
    cadence: 'per user / month',
    description: 'For product teams shipping every day.',
    cta: 'Start 14-day trial',
    href: '/signup',
    featured: true,
    features: [
      'Unlimited services and environments',
      '90-day metric retention',
      'AI assistant with citations',
      'Incident workflows and postmortems',
      'Feature flags and rollbacks',
      'Role-based access control',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'annual',
    description: 'For platform organisations with compliance needs.',
    cta: 'Talk to sales',
    href: '/contact?topic=pricing',
    features: [
      'Everything in Team',
      'SSO / SAML and SCIM',
      'Unlimited retention and audit export',
      'Private deployment options',
      '99.95% uptime SLA',
      'Dedicated solutions architect',
    ],
  },
]

export const FAQS = [
  {
    q: 'What exactly does NEXUS replace?',
    a: 'It is the shared context layer above the tools you already run. Instead of replacing your CI, APM or incident tool, NEXUS correlates their events around a single service identity so humans and the AI assistant can reason across them.',
  },
  {
    q: 'How does the AI assistant avoid hallucinating?',
    a: 'Answers are grounded in indexed catalog data, deployments, metrics and documentation. The assistant returns citations for its claims and is restricted from mutating state; any write still goes through RBAC-enforced API endpoints.',
  },
  {
    q: 'Can we self-host NEXUS?',
    a: 'Yes. The application ships as a single Next.js deployment with a Prisma-backed database, and the Enterprise plan supports private deployment. The demo here uses SQLite; production can point Prisma at Postgres.',
  },
  {
    q: 'How is access controlled?',
    a: 'Every API route validates the server-side session and checks a permission on the server. Roles range from read-only User to Super Admin, and every privileged action is written to the audit log.',
  },
  {
    q: 'Do you support SSO?',
    a: 'Enterprise includes SAML SSO and SCIM provisioning. The core application models identities and sessions explicitly so SSO can be layered in without changing authorization rules.',
  },
  {
    q: 'How long does onboarding take?',
    a: 'Most teams import their services from a repository or manifest on day one. Deployments and metrics can be wired incrementally, and the seeded demo workspace lets you explore every module before connecting anything.',
  },
]

export const VALUES = [
  {
    title: 'Context over dashboards',
    description: 'A chart without the change that caused it is trivia. We optimise for the answer, not the graph.',
    icon: Layers,
  },
  {
    title: 'Evidence over confidence',
    description: 'The assistant cites its sources, and humans can verify every claim before acting.',
    icon: ShieldCheck,
  },
  {
    title: 'Safe by default',
    description: 'Immutable history, reversible changes and server-enforced permissions are not add-ons.',
    icon: Lock,
  },
  {
    title: 'Built for the responder',
    description: 'The person paged at 3am is our primary user. Every flow is designed to reduce their time to clarity.',
    icon: Siren,
  },
]

export const TEAM = [
  { name: 'Mohammad Tavakoli', role: 'Founder & Product Engineer', focus: 'Product architecture, frontend systems', color: '#14b8a6' },
  { name: 'Sarah Chen', role: 'Platform Engineering', focus: 'Delivery pipelines, reliability', color: '#f59e0b' },
  { name: 'Alex Morgan', role: 'Engineering Leadership', focus: 'Developer experience, analytics', color: '#8b5cf6' },
  { name: 'Emma Davis', role: 'Security Engineering', focus: 'RBAC, audit, threat modelling', color: '#ef4444' },
]

export const CHANGELOG = [
  {
    version: '1.6',
    date: 'December 2026',
    title: 'Account security and public site',
    items: [
      'Real email + password authentication with scrypt hashing',
      'Account settings with password rotation and session revocation',
      'Email verification and password reset flows',
      'New marketing site and route-first navigation',
    ],
  },
  {
    version: '1.5',
    date: 'November 2026',
    title: 'Route-first product surfaces',
    items: [
      'Every view now has a shareable, crawlable URL',
      'Deep links for services, deployments and incidents',
      'Command palette respects browser history',
    ],
  },
  {
    version: '1.4',
    date: 'October 2026',
    title: 'Grounded AI investigations',
    items: [
      'Assistant answers include citations to deploys, metrics and docs',
      'Knowledge search across ADRs and postmortems',
      'Conversation persistence per user',
    ],
  },
  {
    version: '1.3',
    date: 'September 2026',
    title: 'Reliability workflows',
    items: [
      'Incident timelines assemble deploys and flag changes automatically',
      'One-click postmortem drafts',
      'DORA metrics from real deployment events',
    ],
  },
]

export const STATS = [
  { value: '63%', number: 63, suffix: '%', decimals: 0, label: 'faster mean time to recovery' },
  { value: '4.2×', number: 4.2, suffix: '×', decimals: 1, label: 'more deploys per week' },
  { value: '9', number: 9, suffix: '', decimals: 0, label: 'integrated modules' },
  { value: '99.95%', number: 99.95, suffix: '%', decimals: 2, label: 'uptime target' },
]

export const TRUSTED_BY = ['Northwind', 'Contoso', 'Fabrikam', 'Initech', 'Umbrella', 'Globex']
