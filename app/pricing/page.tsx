'use client';

import { AppShell, PageHeader } from '@/components/layout/AppShell';

const TIERS = [
  { name: 'Free', price: '$0', tagline: 'Try the idea', features: ['5 contacts', '3 simulated outreach tests', 'Manual summaries', 'Basic safety check-in'] },
  { name: 'Personal', price: '$12', tagline: 'Stay connected', highlight: true, features: ['100 contacts', 'Scheduled outreach', 'AI summaries', 'Wellness Gate', 'Trusted safety circle'] },
  { name: 'Family', price: '$24', tagline: 'Care together', features: ['Multiple family members', 'Elder check-ins', 'Shared safety circle', 'Family summaries'] },
  { name: 'Pro', price: '$39', tagline: 'For your work', features: ['Business follow-ups', 'Client check-ins', 'Lead follow-up', 'CRM export (soon)'] },
  { name: 'Business', price: 'Custom', tagline: 'For teams', features: ['Team agents', 'Reception/follow-up workflows', 'API / integration (soon)', 'Compliance controls'] },
];

export default function PricingPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Pricing"
        title="Start free. Grow when you’re ready."
        subtitle="Placeholder pricing — no payment is taken in this preview."
      />
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {TIERS.map((t) => (
          <div key={t.name} className={`card-tight flex flex-col ${t.highlight ? 'ring-2 ring-aurora-indigo' : ''}`}>
            {t.highlight && <span className="chip mb-2 self-start bg-aurora-indigo/10 text-aurora-indigo">Popular</span>}
            <h3 className="text-lg font-extrabold text-ink">{t.name}</h3>
            <p className="text-xs text-ink-muted">{t.tagline}</p>
            <p className="mt-3 text-2xl font-extrabold text-ink">
              {t.price}
              {t.price !== 'Custom' && <span className="text-sm font-medium text-ink-muted">/mo</span>}
            </p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-ink-soft">
              {t.features.map((f) => <li key={f} className="flex items-start gap-2"><span className="text-safe">✓</span>{f}</li>)}
            </ul>
            <button className="btn-ghost mt-5" onClick={() => alert('Payments are not enabled in this preview.')}>
              {t.name === 'Free' ? 'Get started' : 'Choose plan'}
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
