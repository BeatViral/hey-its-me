'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, CircleBadge, ConsentBadge, TemperatureBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { newId, relativeTime } from '@/lib/format';
import type { Channel, Circle, ConsentStatus, Contact } from '@/lib/types';

const CIRCLES: Circle[] = ['Family', 'Close Friends', 'Old Friends', 'Business', 'Services', 'Health / Care', 'Community', 'Trusted Safety Circle', 'Do Not Contact'];
const CHANNELS: Channel[] = ['Call', 'SMS', 'WhatsApp', 'Email'];
const CONSENTS: ConsentStatus[] = ['Unknown', 'Consented', 'Do not contact'];

export default function PeoplePage() {
  const { contacts, addContact, deleteContact, user } = useStore();
  const [filter, setFilter] = useState<Circle | 'All'>('All');
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(
    () => (filter === 'All' ? contacts : contacts.filter((c) => c.circle === filter)),
    [contacts, filter]
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="My People"
        title="Everyone you stay connected to"
        subtitle="Sort people into circles. Your proxy will never contact anyone marked Do Not Contact."
        action={<button onClick={() => setShowAdd(true)} className="btn-primary">＋ Add contact</button>}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setFilter('All')} className={`chip ${filter === 'All' ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>All ({contacts.length})</button>
        {CIRCLES.map((c) => {
          const count = contacts.filter((x) => x.circle === c).length;
          if (count === 0) return null;
          return (
            <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>{c} ({count})</button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div key={c.id} className="card-tight flex flex-col">
            <div className="flex items-start justify-between">
              <div>
                <Link href={`/people/view/?id=${c.id}`} className="text-lg font-extrabold text-ink hover:underline">{c.name}</Link>
                <p className="text-xs text-ink-muted">{c.relationship_type}</p>
              </div>
              <CircleBadge value={c.circle} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <TemperatureBadge value={c.relationship_temperature} />
              <ConsentBadge value={c.consent_status} />
              {c.is_trusted_safety_contact && <Badge tone="violet">Safety circle</Badge>}
            </div>
            <div className="mt-4 space-y-1 text-xs text-ink-muted">
              <p>Channel: <span className="font-semibold text-ink-soft">{c.preferred_channel}</span></p>
              <p>Last real contact: <span className="font-semibold text-ink-soft">{relativeTime(c.last_real_contact_at)}</span></p>
              <p>Last AI check-in: <span className="font-semibold text-ink-soft">{relativeTime(c.last_ai_contact_at)}</span></p>
              <p>Next outreach: <span className="font-semibold text-ink-soft">{relativeTime(c.next_outreach_at)}</span></p>
            </div>
            {(c.do_not_contact || c.consent_status === 'Do not contact') && (
              <p className="mt-3 rounded-xl bg-alert/8 px-3 py-2 text-xs font-semibold text-alert">🚫 Outreach blocked — Do Not Contact</p>
            )}
            <div className="mt-4 flex gap-2">
              <Link href={`/people/view/?id=${c.id}`} className="btn-ghost flex-1 px-3 py-2 text-xs">Open</Link>
              <button
                onClick={() => { if (confirm(`Delete ${c.name}? This also removes their rules.`)) deleteContact(c.id); }}
                className="btn-ghost px-3 py-2 text-xs text-alert"
              >Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <AddContactModal
          userId={user.id}
          onClose={() => setShowAdd(false)}
          onAdd={(contact) => { addContact(contact); setShowAdd(false); }}
        />
      )}
    </AppShell>
  );
}

function AddContactModal({ userId, onAdd, onClose }: { userId: string; onAdd: (c: Contact) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState('');
  const [circle, setCircle] = useState<Circle>('Family');
  const [channel, setChannel] = useState<Channel>('Call');
  const [consent, setConsent] = useState<ConsentStatus>('Unknown');
  const [notes, setNotes] = useState('');

  function submit() {
    if (!name.trim()) return;
    onAdd({
      id: newId('c'),
      user_id: userId,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      relationship_type: relationship.trim() || circle,
      circle,
      preferred_channel: channel,
      consent_status: consent,
      relationship_temperature: 'Warm',
      last_real_contact_at: null,
      last_ai_contact_at: null,
      next_outreach_at: null,
      notes: notes.trim(),
      is_trusted_safety_contact: circle === 'Trusted Safety Circle',
      do_not_contact: circle === 'Do Not Contact' || consent === 'Do not contact',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="w-full max-w-lg rounded-4xl bg-canvas-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-extrabold text-ink">Add a contact</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="field-label">Name</label><input className="field-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="field-label">Phone</label><input className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><label className="field-label">Email</label><input className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="field-label">Relationship</label><input className="field-input" value={relationship} onChange={(e) => setRelationship(e.target.value)} /></div>
          <div><label className="field-label">Circle</label><select className="field-input" value={circle} onChange={(e) => setCircle(e.target.value as Circle)}>{CIRCLES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="field-label">Channel</label><select className="field-input" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>{CHANNELS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="field-label">Consent</label><select className="field-input" value={consent} onChange={(e) => setConsent(e.target.value as ConsentStatus)}>{CONSENTS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="field-label">Notes</label><textarea className="field-input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} className="btn-primary">Add contact</button>
        </div>
      </div>
    </div>
  );
}
