'use client';

import { useState } from 'react';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, UrgencyBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { dateTime } from '@/lib/format';
import { formatDuration } from '@/lib/summaryEngine';

export default function SummariesPage() {
  const { conversations, contacts } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Summaries"
        title="Every conversation, clearly captured"
        subtitle="Mood, key points, action items, and whether anyone needs you personally."
      />

      {conversations.length === 0 && <div className="card text-sm text-ink-muted">No summaries yet. Run a simulation in the Call Room.</div>}

      <div className="grid gap-4">
        {conversations.map((c) => {
          const contact = contacts.find((x) => x.id === c.contact_id);
          const open = openId === c.id;
          const urgent = c.urgency_level === 'High' || c.urgency_level === 'Emergency';
          return (
            <div key={c.id} className="card">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-extrabold text-ink">{contact?.name ?? 'Unknown'}</h3>
                    <UrgencyBadge value={c.urgency_level} />
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{dateTime(c.created_at)} · {c.channel} · {formatDuration(c.duration_seconds)}</p>
                </div>
                <button onClick={() => setOpenId(open ? null : c.id)} className="btn-ghost px-3 py-2 text-xs">{open ? 'Hide transcript' : 'View transcript'}</button>
              </div>

              {urgent && <p className="mt-3 rounded-2xl bg-alert/8 p-3 text-sm font-semibold text-alert">This may require your personal attention.</p>}

              <p className="mt-3 text-sm text-ink-soft">{c.summary}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <Meta label="Mood" value={c.mood} />
                <Meta label="Sentiment" value={c.sentiment} />
                <Meta label="Follow-up" value={c.recipient_requested_human_followup ? 'Personal call' : 'Not required'} />
                <Meta label="Disclosure" value={c.disclosure_accepted ? 'Accepted' : 'Declined'} />
              </div>

              {c.key_points.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-ink-muted">Key points</p>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {c.key_points.map((k) => <li key={k}><Badge tone="indigo">{k}</Badge></li>)}
                  </ul>
                </div>
              )}

              {c.action_items.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-ink-muted">Action items</p>
                  <ul className="mt-1 space-y-1 text-sm text-ink-soft">
                    {c.action_items.map((a) => <li key={a} className="flex gap-2"><span className="text-amber">◆</span>{a}</li>)}
                  </ul>
                </div>
              )}

              {open && (
                <div className="mt-4 space-y-2 border-t border-ink/10 pt-4">
                  {c.transcript.map((line, i) => (
                    <div key={i} className={line.speaker === 'AI' ? '' : 'flex justify-end'}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${line.speaker === 'AI' ? 'bg-canvas-sunken text-ink-soft' : 'bg-aurora-indigo/10 text-ink'}`}>
                        <span className="mr-2 text-[10px] font-bold uppercase text-ink-muted">{line.speaker === 'AI' ? 'AI' : contact?.name}</span>
                        {line.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-canvas-sunken p-3">
      <p className="text-[11px] text-ink-muted">{label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
