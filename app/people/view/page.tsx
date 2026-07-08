'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, CircleBadge, ConsentBadge, TemperatureBadge, UrgencyBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { dateTime, relativeTime } from '@/lib/format';
import type { Circle, ConsentStatus, RelationshipTemperature } from '@/lib/types';

const TEMPS: RelationshipTemperature[] = ['Warm', 'Needs follow-up', 'At risk', 'Do not contact'];
const CONSENTS: ConsentStatus[] = ['Unknown', 'Consented', 'Do not contact'];

function ContactDetail() {
  const params = useSearchParams();
  const id = params.get('id');
  const { contacts, rules, conversations, updateContact } = useStore();
  const contact = contacts.find((c) => c.id === id);
  const [editing, setEditing] = useState(false);

  if (!contact) {
    return (
      <div className="card text-center">
        <p className="text-ink-soft">Contact not found.</p>
        <Link href="/people" className="btn-primary mt-4 inline-flex">Back to My People</Link>
      </div>
    );
  }

  const contactRules = rules.filter((r) => r.contact_id === contact.id);
  const contactConvos = conversations.filter((c) => c.contact_id === contact.id);

  return (
    <>
      <PageHeader
        eyebrow="My People"
        title={contact.name}
        subtitle={contact.relationship_type}
        action={<button onClick={() => setEditing((e) => !e)} className="btn-ghost">{editing ? 'Done' : 'Edit'}</button>}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            <CircleBadge value={contact.circle} />
            <TemperatureBadge value={contact.relationship_temperature} />
            <ConsentBadge value={contact.consent_status} />
            {contact.is_trusted_safety_contact && <Badge tone="violet">Trusted safety contact</Badge>}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Info label="Phone" value={contact.phone || '—'} />
            <Info label="Email" value={contact.email || '—'} />
            <Info label="Preferred channel" value={contact.preferred_channel} />
            <Info label="Last real conversation" value={relativeTime(contact.last_real_contact_at)} />
            <Info label="Last AI check-in" value={relativeTime(contact.last_ai_contact_at)} />
            <Info label="Next scheduled outreach" value={relativeTime(contact.next_outreach_at)} />
          </div>

          <div className="mt-6">
            <p className="field-label">Notes</p>
            <p className="rounded-2xl bg-canvas-sunken p-4 text-sm text-ink-soft">{contact.notes || 'No notes yet.'}</p>
          </div>

          {editing && (
            <div className="mt-6 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-2">
              <div>
                <label className="field-label">Relationship temperature</label>
                <select className="field-input" value={contact.relationship_temperature} onChange={(e) => updateContact(contact.id, { relationship_temperature: e.target.value as RelationshipTemperature })}>
                  {TEMPS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Consent status</label>
                <select className="field-input" value={contact.consent_status} onChange={(e) => updateContact(contact.id, { consent_status: e.target.value as ConsentStatus, do_not_contact: e.target.value === 'Do not contact' })}>
                  {CONSENTS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="field-label">Notes</label>
                <textarea className="field-input" rows={3} value={contact.notes} onChange={(e) => updateContact(contact.id, { notes: e.target.value })} />
              </div>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-canvas-sunken p-3 sm:col-span-2">
                <input type="checkbox" checked={contact.do_not_contact} onChange={(e) => updateContact(contact.id, { do_not_contact: e.target.checked })} className="h-5 w-5 accent-alert" />
                <span className="text-sm font-semibold text-ink-soft">Mark as Do Not Contact (blocks all outreach)</span>
              </label>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <p className="section-eyebrow mb-3">Outreach rules</p>
            {contactRules.length === 0 ? (
              <p className="text-sm text-ink-muted">No rules yet. <Link href="/planner" className="text-aurora-indigo hover:underline">Create one</Link>.</p>
            ) : (
              <div className="space-y-2">
                {contactRules.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-canvas-sunken p-3">
                    <p className="text-sm font-bold text-ink">{r.rule_name}</p>
                    <p className="text-xs text-ink-muted">{r.rule_type} · {r.frequency} · {r.time_window}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <p className="section-eyebrow mb-3">Open action items</p>
            {contactConvos.flatMap((c) => c.action_items).length === 0 ? (
              <p className="text-sm text-ink-muted">None.</p>
            ) : (
              <ul className="space-y-2 text-sm text-ink-soft">
                {contactConvos.flatMap((c) => c.action_items).map((a, i) => (
                  <li key={i} className="flex gap-2"><span className="text-amber">◆</span>{a}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="card lg:col-span-3">
          <p className="section-eyebrow mb-4">Relationship history</p>
          {contactConvos.length === 0 ? (
            <p className="text-sm text-ink-muted">No conversations yet.</p>
          ) : (
            <div className="relative space-y-4 pl-6">
              <span className="absolute left-[7px] top-2 bottom-2 w-px bg-ink/10" aria-hidden />
              {contactConvos.map((c) => (
                <div key={c.id} className="relative">
                  <span className="absolute -left-6 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-freedom-gradient text-[9px] text-white shadow-glow">●</span>
                  <div className="rounded-2xl bg-canvas-sunken p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-ink">{c.channel} · {dateTime(c.created_at)}</p>
                      <UrgencyBadge value={c.urgency_level} />
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">{c.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function ContactDetailPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="card">Loading…</div>}>
        <ContactDetail />
      </Suspense>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-canvas-sunken p-4">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 font-semibold text-ink">{value}</p>
    </div>
  );
}
