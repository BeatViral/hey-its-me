'use client';

import { useState } from 'react';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { newId, relativeTime } from '@/lib/format';
import type { Frequency, OutreachRule, RuleType, TimeWindow } from '@/lib/types';

const RULE_TYPES: RuleType[] = ['Relationship check-in', 'Life admin follow-up', 'Business follow-up', 'Safety escalation', 'Birthday / occasion', 'Custom'];
const FREQS: Frequency[] = ['Once', 'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Custom'];
const WINDOWS: TimeWindow[] = ['Morning', 'Afternoon', 'Evening'];

export default function PlannerPage() {
  const { rules, contacts, addRule, updateRule, deleteRule, user } = useStore();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Outreach Planner"
        title="Design how your proxy reaches out"
        subtitle="All non-admin outreach requires your wellness check-in before it runs."
        action={<button onClick={() => setShowAdd(true)} className="btn-primary">＋ New rule</button>}
      />

      <div className="grid gap-4">
        {rules.length === 0 && <div className="card text-sm text-ink-muted">No rules yet. Create your first one.</div>}
        {rules.map((r) => {
          const c = contacts.find((x) => x.id === r.contact_id);
          return (
            <div key={r.id} className="card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-extrabold text-ink">{r.rule_name}</h3>
                    {r.rule_type === 'Safety escalation' && <Badge tone="violet">Safety</Badge>}
                    {!r.active && <Badge tone="neutral">Paused</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">
                    {c?.name ?? 'No contact'} · {r.rule_type} · {r.frequency} · {r.time_window} · next {relativeTime(r.next_run_at)}
                  </p>
                  <p className="mt-2 text-sm text-ink-soft">{r.conversation_goal}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.requires_approval && <Badge tone="amber">Requires approval</Badge>}
                    {r.pause_if_user_unconfirmed && <Badge tone="indigo">Pauses if unconfirmed</Badge>}
                    {r.escalation_enabled && <Badge tone="alert">Escalates if urgent</Badge>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => updateRule(r.id, { active: !r.active })} className="btn-ghost px-3 py-2 text-xs">{r.active ? 'Pause' : 'Activate'}</button>
                  <button onClick={() => { if (confirm('Delete this rule?')) deleteRule(r.id); }} className="btn-ghost px-3 py-2 text-xs text-alert">Delete</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <AddRuleModal
          userId={user.id}
          contacts={contacts.map((c) => ({ id: c.id, name: c.name }))}
          defaultOpening={user.default_opening_line}
          onClose={() => setShowAdd(false)}
          onAdd={(rule) => { addRule(rule); setShowAdd(false); }}
        />
      )}
    </AppShell>
  );
}

function AddRuleModal({
  userId,
  contacts,
  defaultOpening,
  onAdd,
  onClose,
}: {
  userId: string;
  contacts: { id: string; name: string }[];
  defaultOpening: string;
  onAdd: (r: OutreachRule) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [contactId, setContactId] = useState(contacts[0]?.id ?? '');
  const [type, setType] = useState<RuleType>('Relationship check-in');
  const [freq, setFreq] = useState<Frequency>('Weekly');
  const [win, setWin] = useState<TimeWindow>('Afternoon');
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [pauseIfUnconfirmed, setPauseIfUnconfirmed] = useState(true);
  const [escalation, setEscalation] = useState(false);
  const [goal, setGoal] = useState('');
  const [opening, setOpening] = useState(defaultOpening);
  const [questions, setQuestions] = useState('How are you?\nAnything you need help with?');
  const [avoid, setAvoid] = useState('Medical advice');
  const [summaryFormat, setSummaryFormat] = useState('Mood, key updates, action items, urgency.');

  function submit() {
    if (!name.trim()) return;
    onAdd({
      id: newId('r'),
      user_id: userId,
      contact_id: contactId,
      rule_name: name.trim(),
      rule_type: type,
      frequency: freq,
      time_window: win,
      requires_approval: requiresApproval,
      pause_if_user_unconfirmed: pauseIfUnconfirmed,
      escalation_enabled: escalation,
      conversation_goal: goal.trim(),
      opening_script: opening,
      questions_to_ask: questions.split('\n').map((q) => q.trim()).filter(Boolean),
      things_to_avoid: avoid.split('\n').map((a) => a.trim()).filter(Boolean),
      summary_format: summaryFormat,
      active: true,
      next_run_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="my-8 w-full max-w-2xl rounded-4xl bg-canvas-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-extrabold text-ink">New outreach rule</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="field-label">Rule name</label><input className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Call Mum every Sunday" /></div>
          <div><label className="field-label">Contact</label><select className="field-input" value={contactId} onChange={(e) => setContactId(e.target.value)}>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="field-label">Rule type</label><select className="field-input" value={type} onChange={(e) => setType(e.target.value as RuleType)}>{RULE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="field-label">Frequency</label><select className="field-input" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)}>{FREQS.map((f) => <option key={f}>{f}</option>)}</select></div>
          <div><label className="field-label">Time window</label><select className="field-input" value={win} onChange={(e) => setWin(e.target.value as TimeWindow)}>{WINDOWS.map((w) => <option key={w}>{w}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="field-label">Conversation goal</label><input className="field-input" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Warm check-in, see if anything needs personal follow-up." /></div>
          <div className="sm:col-span-2"><label className="field-label">Opening script (disclosure)</label><textarea className="field-input" rows={2} value={opening} onChange={(e) => setOpening(e.target.value)} /></div>
          <div><label className="field-label">Questions to ask (one per line)</label><textarea className="field-input" rows={3} value={questions} onChange={(e) => setQuestions(e.target.value)} /></div>
          <div><label className="field-label">Things to avoid (one per line)</label><textarea className="field-input" rows={3} value={avoid} onChange={(e) => setAvoid(e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="field-label">Summary format</label><input className="field-input" value={summaryFormat} onChange={(e) => setSummaryFormat(e.target.value)} /></div>
        </div>
        <div className="mt-4 space-y-2">
          <Check label="Requires approval before sending?" value={requiresApproval} onChange={setRequiresApproval} />
          <Check label="Pause if I haven’t checked in?" value={pauseIfUnconfirmed} onChange={setPauseIfUnconfirmed} />
          <Check label="Escalate if urgent?" value={escalation} onChange={setEscalation} />
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} className="btn-primary">Create rule</button>
        </div>
      </div>
    </div>
  );
}

function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-canvas-sunken px-4 py-3">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-aurora-indigo" />
      <span className="text-sm font-semibold text-ink-soft">{label}</span>
    </label>
  );
}
