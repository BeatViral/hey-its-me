'use client';

import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge, ModeBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { resolveMode, modeLabel, isCheckInOverdue } from '@/lib/safetyEngine';
import { buildSafetyDisclosure } from '@/lib/agentPrompt';
import { relativeTime, newId } from '@/lib/format';

export default function SafetyPage() {
  const store = useStore();
  const { user, contacts, wellness, checkIn, setWellnessMode, updateWellness, addEscalation, escalations, resolveEscalation } = store;
  const mode = resolveMode(wellness);
  const overdue = isCheckInOverdue(wellness);
  const safetyContacts = contacts.filter((c) => c.is_trusted_safety_contact);

  function triggerSafetyAlert() {
    setWellnessMode('safety_escalation');
    safetyContacts.forEach((c) => {
      addEscalation({
        id: newId('esc'),
        user_id: user.id,
        contact_id: c.id,
        escalation_type: 'Missed check-in',
        severity: 'High',
        message: buildSafetyDisclosure(user, c),
        status: 'open',
        created_at: new Date().toISOString(),
        resolved_at: null,
      });
    });
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Safety"
        title="Wellness Gate & Dead Man check-in"
        subtitle="Your agent should never pretend life is normal when you have not checked in."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="section-eyebrow">Current mode</p>
            <ModeBadge value={mode} />
          </div>
          <p className="mt-3 text-sm text-ink-soft">
            {mode === 'normal' && 'You’ve checked in recently. Approved scheduled outreach may continue.'}
            {mode === 'paused' && 'You have not checked in. Non-essential outreach is paused.'}
            {mode === 'safety_escalation' && 'Only trusted safety contacts can be reached, cautiously, until you check in.'}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Last check-in" value={relativeTime(wellness.last_checked_in_at)} />
            <Stat label="Next required" value={relativeTime(wellness.next_required_check_in_at)} />
            <Stat label="Missed count" value={String(wellness.missed_count)} />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={checkIn} className="btn-safe">✓ I’m okay — continue outreach</button>
            <button onClick={() => setWellnessMode('paused')} className="btn-ghost">Pause all outreach</button>
            <button onClick={() => setWellnessMode('normal')} className="btn-ghost">Only urgent/admin</button>
            <button onClick={triggerSafetyAlert} className="btn-danger">Activate safety mode</button>
          </div>
        </div>

        <div className="card">
          <p className="section-eyebrow mb-4">Check-in settings</p>
          <div className="space-y-3">
            <SettingToggle label="Daily check-in required" value={wellness.daily_required} onChange={(v) => updateWellness({ daily_required: v })} />
            <SettingToggle label="Weekly check-in required" value={wellness.weekly_required} onChange={(v) => updateWellness({ weekly_required: v })} />
            <SettingToggle label="Pause outreach on miss" value={wellness.pause_on_miss} onChange={(v) => updateWellness({ pause_on_miss: v })} />
          </div>
          <div className="mt-4">
            <label className="field-label">Grace period (hours)</label>
            <input type="number" min={0} className="field-input" value={wellness.grace_period_hours} onChange={(e) => updateWellness({ grace_period_hours: Number(e.target.value) })} />
          </div>
          <div className="mt-4">
            <label className="field-label">Escalation delay</label>
            <div className="flex flex-wrap gap-2">
              {([12, 24, 48, 72] as const).map((h) => (
                <button key={h} onClick={() => updateWellness({ escalation_delay_hours: h })} className={`chip ${wellness.escalation_delay_hours === h ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>{h}h</button>
              ))}
            </div>
          </div>
        </div>

        {/* Trusted safety circle */}
        <div className="card lg:col-span-2">
          <p className="section-eyebrow mb-4">Trusted safety circle</p>
          {safetyContacts.length === 0 ? (
            <p className="text-sm text-ink-muted">No trusted safety contacts yet. Add someone and mark them as a trusted safety contact.</p>
          ) : (
            <div className="space-y-2">
              {safetyContacts.map((c, i) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-muted">{c.relationship_type} · {c.preferred_channel}</p>
                  </div>
                  <Badge tone="violet">Escalation {i + 1}</Badge>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 rounded-2xl bg-canvas-sunken p-4 text-sm text-ink-soft">
            <b>Safety message preview:</b> “{safetyContacts[0] ? buildSafetyDisclosure(user, safetyContacts[0]) : `Hi, this is ${user.name}’s AI assistant…`}”
          </p>
        </div>

        {/* Escalations */}
        <div className="card">
          <p className="section-eyebrow mb-4">Escalations</p>
          {escalations.length === 0 ? (
            <p className="text-sm text-ink-muted">No escalations. {overdue ? 'You’re overdue — consider checking in.' : 'All calm.'}</p>
          ) : (
            <div className="space-y-2">
              {escalations.map((e) => (
                <div key={e.id} className={`rounded-2xl p-3 ${e.status === 'open' ? 'bg-alert/8' : 'bg-canvas-sunken'}`}>
                  <div className="flex items-center justify-between">
                    <Badge tone={e.status === 'open' ? 'alert' : 'safe'}>{e.status}</Badge>
                    {e.status === 'open' && <button onClick={() => resolveEscalation(e.id)} className="text-xs font-semibold text-aurora-indigo hover:underline">Resolve</button>}
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">{e.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-canvas-sunken p-4">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 font-bold text-ink">{value}</p>
    </div>
  );
}

function SettingToggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)} className="flex w-full items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3 text-left">
      <span className="text-sm font-semibold text-ink-soft">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${value ? 'bg-safe' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${value ? 'left-5' : 'left-0.5'}`} />
      </span>
    </button>
  );
}
