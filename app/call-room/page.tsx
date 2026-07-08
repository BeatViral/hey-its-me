'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, UrgencyBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { canRunOutreach, resolveMode } from '@/lib/safetyEngine';
import { simulateConversation } from '@/lib/outreachEngine';
import { buildOpeningDisclosure } from '@/lib/agentPrompt';
import { newId } from '@/lib/format';
import type { SimulatedConversation } from '@/lib/types';

type Phase = 'setup' | 'live' | 'summary';

export default function CallRoomPage() {
  const store = useStore();
  const { user, contacts, rules, wellness, updateContact, addConversation, addEscalation } = store;

  const [contactId, setContactId] = useState(contacts[0]?.id ?? '');
  const [ruleId, setRuleId] = useState<string>('');
  const [phase, setPhase] = useState<Phase>('setup');
  const [visibleLines, setVisibleLines] = useState(0);
  const [conversation, setConversation] = useState<SimulatedConversation | null>(null);

  const contact = contacts.find((c) => c.id === contactId) ?? null;
  const rule = rules.find((r) => r.id === ruleId) ?? null;
  const contactRules = rules.filter((r) => r.contact_id === contactId);

  const decision = useMemo(() => {
    if (!contact) return null;
    return canRunOutreach(user, contact, rule, wellness);
  }, [user, contact, rule, wellness]);

  const opening = contact ? buildOpeningDisclosure(user, rule ?? undefined) : '';
  const mode = resolveMode(wellness);

  function startCall() {
    if (!contact || !decision?.allowed) return;
    const conv = simulateConversation(user, contact, rule);
    setConversation(conv);
    setVisibleLines(1);
    setPhase('live');
  }

  function nextLine() {
    if (!conversation) return;
    if (visibleLines < conversation.transcript.length) {
      setVisibleLines((v) => v + 1);
    } else {
      endCall();
    }
  }

  function endCall() {
    if (!conversation || !contact) return;
    addConversation(conversation);
    updateContact(contact.id, { last_ai_contact_at: new Date().toISOString() });
    if (conversation.urgency_level === 'High' || conversation.urgency_level === 'Emergency') {
      addEscalation({
        id: newId('esc'),
        user_id: user.id,
        contact_id: contact.id,
        escalation_type: 'Urgent conversation',
        severity: conversation.urgency_level,
        message: `${contact.name}: ${conversation.summary}`,
        status: 'open',
        created_at: new Date().toISOString(),
        resolved_at: null,
      });
    }
    setPhase('summary');
  }

  function reset() {
    setPhase('setup');
    setVisibleLines(0);
    setConversation(null);
  }

  // Auto-play the live transcript so the demo feels alive, then roll into the summary.
  useEffect(() => {
    if (phase !== 'live' || !conversation) return;
    if (visibleLines < conversation.transcript.length) {
      const t = setTimeout(() => setVisibleLines((v) => v + 1), 1500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => endCall(), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, conversation, visibleLines]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Call Room"
        title="Test how your proxy will speak"
        subtitle="Every outreach starts with clear AI disclosure. Nothing here places a real call."
      />

      {phase === 'setup' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <p className="section-eyebrow mb-4">Set up the outreach</p>
            <div className="space-y-4">
              <div>
                <label className="field-label">Contact</label>
                <select className="field-input" value={contactId} onChange={(e) => { setContactId(e.target.value); setRuleId(''); }}>
                  {contacts.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.circle}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Outreach rule (optional)</label>
                <select className="field-input" value={ruleId} onChange={(e) => setRuleId(e.target.value)}>
                  <option value="">Ad-hoc check-in</option>
                  {contactRules.map((r) => <option key={r.id} value={r.id}>{r.rule_name}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Outreach preview + gate */}
          <div className="card">
            <p className="section-eyebrow mb-4">Outreach preview</p>
            {contact && decision && (
              <div className="space-y-3 text-sm">
                <PreviewRow label="Who will be contacted" value={contact.name} ok />
                <PreviewRow label="Why" value={rule?.conversation_goal || 'Warm ad-hoc check-in'} ok />
                <PreviewRow label="Disclosure included" value="Yes — identifies as your AI assistant" ok={user.disclosure_required} />
                <PreviewRow label="Your check-in current" value={mode === 'normal' ? 'Yes' : 'No'} ok={mode === 'normal'} />
                <PreviewRow label="Contact consent" value={contact.consent_status} ok={contact.consent_status !== 'Do not contact'} />
                <PreviewRow label="Contactable" value={contact.do_not_contact ? 'No' : 'Yes'} ok={!contact.do_not_contact} />

                <div className="mt-4 rounded-2xl bg-canvas-sunken p-4">
                  <p className="text-xs font-semibold text-ink-muted">Opening line</p>
                  <p className="mt-1 text-ink-soft">“{opening}”</p>
                </div>

                {decision.warnings.map((w) => (
                  <p key={w} className="rounded-xl bg-amber/10 px-3 py-2 text-xs text-amber-deep">⚠ {w}</p>
                ))}

                {decision.allowed ? (
                  <div>
                    {decision.requiresApproval && (
                      <p className="mb-2 rounded-xl bg-amber/10 px-3 py-2 text-xs font-semibold text-amber-deep">{decision.reason}</p>
                    )}
                    <button onClick={startCall} className="btn-primary w-full">
                      {decision.requiresApproval ? '✓ Approve & start simulation' : '☏ Start simulation'}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-alert/8 p-4">
                    <p className="text-sm font-bold text-alert">Outreach blocked</p>
                    <p className="mt-1 text-sm text-ink-soft">{decision.reason}</p>
                    <Link href="/dashboard" className="mt-3 inline-flex text-xs font-semibold text-aurora-indigo hover:underline">Resolve on dashboard →</Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'live' && conversation && contact && (
        <div className="mx-auto max-w-2xl">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-freedom-gradient text-white">☏</span>
                <div>
                  <p className="font-bold text-ink">{contact.name}</p>
                  <p className="text-xs text-safe-deep">● Simulated {conversation.channel} · disclosure sent</p>
                </div>
              </div>
              <Badge tone="indigo">Live</Badge>
            </div>

            <div className="space-y-3">
              {conversation.transcript.slice(0, visibleLines).map((line, i) => (
                <div key={i} className={line.speaker === 'AI' ? '' : 'flex justify-end'}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${line.speaker === 'AI' ? 'bg-canvas-sunken text-ink-soft' : 'bg-aurora-indigo/10 text-ink'}`}>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted">{line.speaker === 'AI' ? 'AI Proxy' : contact.name}</p>
                    {line.text}
                  </div>
                </div>
              ))}
              {visibleLines < conversation.transcript.length && (
                <div className={conversation.transcript[visibleLines]?.speaker === 'AI' ? '' : 'flex justify-end'}>
                  <div className="inline-flex items-center gap-1 rounded-2xl bg-canvas-sunken px-4 py-3">
                    <span className="h-2 w-2 animate-pulseGlow rounded-full bg-aurora-indigo" />
                    <span className="h-2 w-2 animate-pulseGlow rounded-full bg-aurora-indigo" style={{ animationDelay: '0.2s' }} />
                    <span className="h-2 w-2 animate-pulseGlow rounded-full bg-aurora-indigo" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={nextLine} className="btn-primary">
                {visibleLines < conversation.transcript.length ? 'Skip ahead →' : 'End & summarize'}
              </button>
              <button onClick={() => { const c = simulateConversation(user, contact, rule); setConversation(c); setVisibleLines(1); }} className="btn-ghost">↻ Regenerate</button>
              <button onClick={reset} className="btn-ghost text-alert">Stop call</button>
            </div>
          </div>
        </div>
      )}

      {phase === 'summary' && conversation && contact && (
        <div className="mx-auto max-w-2xl">
          <div className="card">
            <div className="flex items-center justify-between">
              <p className="section-eyebrow">Call summary</p>
              <UrgencyBadge value={conversation.urgency_level} />
            </div>
            {(conversation.urgency_level === 'High' || conversation.urgency_level === 'Emergency') && (
              <p className="mt-3 rounded-2xl bg-alert/8 p-3 text-sm font-semibold text-alert">This may require your personal attention.</p>
            )}

            {/* Emotional payoff — the human recap before the structured data */}
            <div className="mt-4 rounded-3xl bg-gradient-to-br from-aurora-indigo/10 via-white to-white p-5">
              <p className="text-2xl font-extrabold text-ink">{leadHeadline(conversation, contact.name)}</p>
              {leadStory(conversation).map((s, i) => (
                <p key={i} className="mt-1 text-sm text-ink-soft">{s}</p>
              ))}
            </div>

            <h2 className="mt-5 text-lg font-extrabold text-ink">Call with {contact.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">{conversation.summary}</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <SummaryBlock title="Mood" items={[conversation.mood]} />
              <SummaryBlock title="Sentiment" items={[conversation.sentiment]} />
              <SummaryBlock title="Key points" items={conversation.key_points} />
              <SummaryBlock title="Action items" items={conversation.action_items} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <Badge tone={conversation.disclosure_accepted ? 'safe' : 'alert'}>Disclosure {conversation.disclosure_accepted ? 'accepted' : 'declined'}</Badge>
              {conversation.recipient_requested_human_followup && <Badge tone="amber">Wants a personal call</Badge>}
            </div>

            <p className="mt-4 rounded-2xl bg-canvas-sunken p-4 text-sm text-ink-soft"><b>Recommendation:</b> {conversation.follow_up_recommendation}</p>

            <div className="mt-6 flex gap-2">
              <Link href="/summaries" className="btn-primary">View all summaries</Link>
              <button onClick={reset} className="btn-ghost">New simulation</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function leadHeadline(conv: SimulatedConversation, name: string): string {
  if (conv.recipient_requested_stop) return `${name} asked us to stop.`;
  if (conv.urgency_level === 'High' || conv.urgency_level === 'Emergency') return `${name} — needs your attention.`;
  return `${name} answered.`;
}

function leadStory(conv: SimulatedConversation): string[] {
  const lines: string[] = [];
  lines.push(`They sounded ${conv.mood.toLowerCase()}.`);
  if (conv.action_items[0]) lines.push(conv.action_items[0] + '.');
  else if (conv.key_points[0]) lines.push(conv.key_points[0] + '.');
  return lines;
}

function PreviewRow({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/5 pb-2">
      <span className="text-ink-muted">{label}</span>
      <span className={`font-semibold ${ok ? 'text-ink' : 'text-alert'}`}>{ok ? '✓' : '✕'} {value}</span>
    </div>
  );
}

function SummaryBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl bg-canvas-sunken p-4">
      <p className="text-xs font-semibold text-ink-muted">{title}</p>
      <ul className="mt-1 space-y-1 text-sm text-ink-soft">
        {items.filter(Boolean).map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  );
}
