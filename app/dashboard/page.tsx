'use client';

import Link from 'next/link';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, ModeBadge, TemperatureBadge, UrgencyBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { resolveMode, modeLabel, isCheckInOverdue } from '@/lib/safetyEngine';
import { dateTime, relativeTime } from '@/lib/format';

export default function DashboardPage() {
  const store = useStore();
  const { contacts, rules, wellness, conversations, escalations, user, checkIn, setWellnessMode } = store;

  const mode = resolveMode(wellness);
  const overdue = isCheckInOverdue(wellness);

  const today = new Date().toDateString();
  const todaysRules = rules.filter(
    (r) => r.active && r.next_run_at && new Date(r.next_run_at).toDateString() === today
  );
  const upcomingRules = rules
    .filter((r) => r.active && r.next_run_at)
    .sort((a, b) => new Date(a.next_run_at!).getTime() - new Date(b.next_run_at!).getTime())
    .slice(0, 5);

  const recentSummaries = conversations.slice(0, 5);
  const actionItems = conversations.flatMap((c) =>
    c.action_items.map((a) => ({ id: c.id + a, text: a, contact: contacts.find((x) => x.id === c.contact_id)?.name }))
  ).slice(0, 6);

  const openEscalations = escalations.filter((e) => e.status === 'open');

  // "Today your proxy kept life moving" — turn recent conversations into
  // human, value-forward highlights for the dashboard hero.
  const keptMoving = conversations.slice(0, 3).map((c) => {
    const contact = contacts.find((x) => x.id === c.contact_id);
    const name = contact?.name ?? 'someone';
    let text: string;
    if (c.recipient_requested_human_followup) text = `Flagged ${name} for a personal follow-up`;
    else if (contact && (contact.circle === 'Services' || contact.circle === 'Health / Care')) text = `Confirmed ${name} details`;
    else text = `Checked in with ${name}`;
    return { id: c.id, text, urgency: c.urgency_level };
  });

  const tempBuckets = {
    Warm: contacts.filter((c) => c.relationship_temperature === 'Warm').length,
    'Needs follow-up': contacts.filter((c) => c.relationship_temperature === 'Needs follow-up').length,
    'At risk': contacts.filter((c) => c.relationship_temperature === 'At risk').length,
    'Do not contact': contacts.filter((c) => c.do_not_contact || c.consent_status === 'Do not contact').length,
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow={`Good to see you, ${user.name}`}
        title="Your presence, at a glance"
        subtitle="Outreach pauses when your real presence is unconfirmed."
        action={
          <Link href="/call-room" className="btn-primary">
            ☏ Open Call Room
          </Link>
        }
      />

      {openEscalations.length > 0 && (
        <div className="mb-6 rounded-3xl border border-alert/30 bg-alert/8 p-5">
          <p className="font-bold text-alert">⚠ {openEscalations.length} escalation(s) may require your personal attention.</p>
          <div className="mt-2 space-y-1 text-sm text-ink-soft">
            {openEscalations.map((e) => (
              <p key={e.id}>• {e.message}</p>
            ))}
          </div>
        </div>
      )}

      {/* Hero: today your proxy kept life moving */}
      {keptMoving.length > 0 && (
        <div className="glow-ring mb-6 overflow-hidden rounded-4xl bg-freedom-gradient p-6 text-white shadow-lift sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Today</p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Your proxy kept {keptMoving.length} {keptMoving.length === 1 ? 'thing' : 'things'} moving.
              </h2>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {keptMoving.map((k) => (
                  <div key={k.id} className="flex items-start gap-2 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-aurora-indigo">✓</span>
                    <span className="text-sm font-semibold">{k.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link href="/summaries" className="btn-amber shrink-0 self-start lg:self-center">
              See what happened →
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Proxy status */}
        <div className="card">
          <p className="section-eyebrow mb-3">Proxy status</p>
          <ModeBadge value={mode} />
          <p className="mt-4 text-sm text-ink-soft">{modeLabel(mode)} — {mode === 'normal' ? 'approved scheduled outreach may continue.' : mode === 'paused' ? 'non-essential outreach is paused until you check in.' : 'only trusted safety contacts can be reached.'}</p>
        </div>

        {/* Wellness Gate */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="section-eyebrow">Wellness Gate</p>
            {overdue ? <Badge tone="amber">Check-in overdue</Badge> : <Badge tone="safe">Check-in current</Badge>}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-canvas-sunken p-4">
              <p className="text-xs text-ink-muted">Last check-in</p>
              <p className="mt-1 font-bold text-ink">{relativeTime(wellness.last_checked_in_at)}</p>
            </div>
            <div className="rounded-2xl bg-canvas-sunken p-4">
              <p className="text-xs text-ink-muted">Next required</p>
              <p className="mt-1 font-bold text-ink">{relativeTime(wellness.next_required_check_in_at)}</p>
            </div>
            <div className="rounded-2xl bg-canvas-sunken p-4">
              <p className="text-xs text-ink-muted">Outreach permission</p>
              <p className="mt-1 font-bold text-ink">{mode === 'normal' ? 'Granted' : mode === 'paused' ? 'Paused' : 'Safety only'}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={checkIn} className="btn-safe">✓ I’m okay — continue outreach</button>
            <button onClick={() => setWellnessMode('paused')} className="btn-ghost">Pause all outreach</button>
            <button onClick={() => setWellnessMode('normal')} className="btn-ghost">Only urgent/admin calls</button>
            <button onClick={() => setWellnessMode('safety_escalation')} className="btn-danger">Activate safety mode</button>
          </div>
        </div>

        {/* Today's outreach */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="section-eyebrow">Today’s scheduled outreach</p>
            <Link href="/planner" className="text-sm font-semibold text-aurora-indigo hover:underline">Manage</Link>
          </div>
          {(todaysRules.length ? todaysRules : upcomingRules).length === 0 ? (
            <p className="text-sm text-ink-muted">Nothing scheduled. Create a rule in the Outreach Planner.</p>
          ) : (
            <div className="space-y-2">
              {(todaysRules.length ? todaysRules : upcomingRules).map((r) => {
                const c = contacts.find((x) => x.id === r.contact_id);
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{r.rule_name}</p>
                      <p className="text-xs text-ink-muted">{c?.name} · {c?.preferred_channel ?? r.time_window} · {relativeTime(r.next_run_at)}</p>
                    </div>
                    <Link href="/call-room" className="btn-ghost px-3 py-2 text-xs">Preview</Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Relationship temperature */}
        <div className="card">
          <p className="section-eyebrow mb-4">Relationship temperature</p>
          <div className="space-y-3">
            {Object.entries(tempBuckets).map(([label, count]) => (
              <div key={label} className="flex items-center justify-between">
                <TemperatureBadge value={label as any} />
                <span className="text-lg font-extrabold text-ink">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent summaries */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="section-eyebrow">Recent summaries</p>
            <Link href="/summaries" className="text-sm font-semibold text-aurora-indigo hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentSummaries.map((c) => {
              const contact = contacts.find((x) => x.id === c.contact_id);
              return (
                <div key={c.id} className="rounded-2xl bg-canvas-sunken p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-ink">{contact?.name}</p>
                    <UrgencyBadge value={c.urgency_level} />
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{c.summary}</p>
                  <p className="mt-1 text-xs text-ink-muted">{dateTime(c.created_at)} · {c.channel}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action items */}
        <div className="card">
          <p className="section-eyebrow mb-4">Action items for you</p>
          {actionItems.length === 0 ? (
            <p className="text-sm text-ink-muted">Nothing needs your personal attention right now.</p>
          ) : (
            <ul className="space-y-3">
              {actionItems.map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-sm text-ink-soft">
                  <span className="mt-0.5 text-amber">◆</span>
                  <span>{a.text}{a.contact ? <span className="text-ink-muted"> · {a.contact}</span> : null}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}
