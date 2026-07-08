'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/Logo';
import { useStore } from '@/lib/store';
import { newId } from '@/lib/format';
import type { Channel, CommunicationStyle, Circle, ConsentStatus } from '@/lib/types';

const STYLES: CommunicationStyle[] = ['Warm', 'Direct', 'Friendly', 'Professional', 'Gentle', 'Humorous'];
const CIRCLES: Circle[] = ['Family', 'Close Friends', 'Old Friends', 'Business', 'Services', 'Health / Care', 'Community', 'Trusted Safety Circle', 'Do Not Contact'];
const CHANNELS: Channel[] = ['Call', 'SMS', 'WhatsApp', 'Email'];
const CONSENTS: ConsentStatus[] = ['Unknown', 'Consented', 'Do not contact'];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUser, updateWellness, addContact, addRule, completeOnboarding } = useStore();
  const [step, setStep] = useState(1);

  // Step 1
  const [displayName, setDisplayName] = useState(user.name);
  const [proxyName, setProxyName] = useState(user.proxy_name);
  const [personality, setPersonality] = useState(user.personality);
  const [style, setStyle] = useState<CommunicationStyle>(user.communication_style);
  const [opening, setOpening] = useState(user.default_opening_line);
  const [disclosureAck, setDisclosureAck] = useState(false);

  // Step 2
  const [dailyCheckin, setDailyCheckin] = useState(true);
  const [weeklyCheckin, setWeeklyCheckin] = useState(true);
  const [pauseOnMiss, setPauseOnMiss] = useState(true);
  const [escalationDelay, setEscalationDelay] = useState<12 | 24 | 48 | 72>(24);
  const [safetyContact, setSafetyContact] = useState('');

  // Step 3
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cCircle, setCCircle] = useState<Circle>('Family');
  const [cChannel, setCChannel] = useState<Channel>('Call');
  const [cConsent, setCConsent] = useState<ConsentStatus>('Unknown');
  const [cNotes, setCNotes] = useState('');
  const [firstContactId, setFirstContactId] = useState<string | null>(null);

  // Step 4
  const [ruleName, setRuleName] = useState('Call Mum every Sunday');

  const canNext1 = displayName.trim() && disclosureAck;

  function saveStep1() {
    updateUser({
      name: displayName.trim(),
      proxy_name: proxyName.trim() || `${displayName.trim()}’s Assistant`,
      personality,
      communication_style: style,
      default_opening_line: opening,
      disclosure_required: true,
    });
    setStep(2);
  }

  function saveStep2() {
    updateWellness({
      daily_required: dailyCheckin,
      weekly_required: weeklyCheckin,
      pause_on_miss: pauseOnMiss,
      escalation_delay_hours: escalationDelay,
    });
    if (safetyContact.trim()) {
      addContact({
        id: newId('c'),
        user_id: user.id,
        name: safetyContact.trim(),
        phone: '',
        email: '',
        relationship_type: 'Trusted contact',
        circle: 'Trusted Safety Circle',
        preferred_channel: 'Call',
        consent_status: 'Consented',
        relationship_temperature: 'Warm',
        last_real_contact_at: null,
        last_ai_contact_at: null,
        next_outreach_at: null,
        notes: 'Added during onboarding as a trusted safety contact.',
        is_trusted_safety_contact: true,
        do_not_contact: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    setStep(3);
  }

  function saveStep3() {
    if (cName.trim()) {
      const id = newId('c');
      addContact({
        id,
        user_id: user.id,
        name: cName.trim(),
        phone: cPhone.trim(),
        email: cEmail.trim(),
        relationship_type: cCircle,
        circle: cCircle,
        preferred_channel: cChannel,
        consent_status: cConsent,
        relationship_temperature: 'Warm',
        last_real_contact_at: null,
        last_ai_contact_at: null,
        next_outreach_at: null,
        notes: cNotes.trim(),
        is_trusted_safety_contact: cCircle === 'Trusted Safety Circle',
        do_not_contact: cCircle === 'Do Not Contact' || cConsent === 'Do not contact',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      setFirstContactId(id);
    }
    setStep(4);
  }

  function saveStep4() {
    const contactId = firstContactId;
    if (contactId && ruleName.trim()) {
      const next = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      addRule({
        id: newId('r'),
        user_id: user.id,
        contact_id: contactId,
        rule_name: ruleName.trim(),
        rule_type: 'Relationship check-in',
        frequency: 'Weekly',
        time_window: 'Afternoon',
        requires_approval: true,
        pause_if_user_unconfirmed: true,
        escalation_enabled: false,
        conversation_goal: 'Warm check-in and see if anything needs personal follow-up.',
        opening_script: opening,
        questions_to_ask: ['How are you?', 'Anything you need help with?'],
        things_to_avoid: ['Medical advice'],
        summary_format: 'Mood, key updates, action items.',
        active: true,
        next_run_at: next,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    setStep(5);
  }

  function finish() {
    completeOnboarding();
    router.push('/dashboard');
  }

  return (
    <div className="min-h-screen bg-aurora-mesh">
      <header className="border-b border-white/50 bg-canvas/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <p className="text-sm font-semibold text-ink-muted">Step {step} of 5</p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {/* Progress */}
        <div className="mb-8 flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full ${n <= step ? 'bg-freedom-gradient' : 'bg-ink/10'}`}
            />
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="card">
            <p className="section-eyebrow mb-2">Step 1</p>
            <h1 className="text-2xl font-extrabold text-ink">Create your proxy identity</h1>
            <p className="mt-1 text-sm text-ink-muted">This is how your AI assistant will represent you — clearly, never secretly.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Your display name</label>
                <input className="field-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Mahmood" />
              </div>
              <div>
                <label className="field-label">Preferred proxy name</label>
                <input className="field-input" value={proxyName} onChange={(e) => setProxyName(e.target.value)} placeholder="Mahmood’s Assistant" />
              </div>
            </div>
            <div className="mt-4">
              <label className="field-label">Short personality description</label>
              <textarea className="field-input" rows={2} value={personality} onChange={(e) => setPersonality(e.target.value)} placeholder="Warm, reliable, calm." />
            </div>
            <div className="mt-4">
              <label className="field-label">Communication style</label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <button key={s} onClick={() => setStyle(s)} className={`chip ${style === s ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <label className="field-label">Your preferred opening line</label>
              <textarea className="field-input" rows={3} value={opening} onChange={(e) => setOpening(e.target.value)} />
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-canvas-sunken p-4">
              <input type="checkbox" checked={disclosureAck} onChange={(e) => setDisclosureAck(e.target.checked)} className="mt-1 h-5 w-5 accent-aurora-indigo" />
              <span className="text-sm text-ink-soft">
                I understand my AI proxy must identify itself as an AI assistant and must{' '}
                <b>not pretend to secretly be me</b>. (Required)
              </span>
            </label>
            <div className="mt-6 flex justify-end">
              <button disabled={!canNext1} onClick={saveStep1} className="btn-primary disabled:opacity-40">Continue</button>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="card">
            <p className="section-eyebrow mb-2">Step 2</p>
            <h1 className="text-2xl font-extrabold text-ink">Safety setup</h1>
            <p className="mt-1 text-sm text-ink-muted">Your agent should never pretend life is normal when you have not checked in.</p>
            <div className="mt-6 space-y-3">
              <Toggle label="Require a daily check-in?" value={dailyCheckin} onChange={setDailyCheckin} />
              <Toggle label="Require a weekly check-in?" value={weeklyCheckin} onChange={setWeeklyCheckin} />
              <Toggle label="Pause outreach if I miss a check-in?" value={pauseOnMiss} onChange={setPauseOnMiss} />
            </div>
            <div className="mt-4">
              <label className="field-label">Escalation delay</label>
              <div className="flex flex-wrap gap-2">
                {([12, 24, 48, 72] as const).map((h) => (
                  <button key={h} onClick={() => setEscalationDelay(h)} className={`chip ${escalationDelay === h ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>{h} hours</button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <label className="field-label">Add a trusted safety contact (optional)</label>
              <input className="field-input" value={safetyContact} onChange={(e) => setSafetyContact(e.target.value)} placeholder="e.g. Layla (Wife)" />
            </div>
            <div className="mt-6 flex justify-between">
              <button onClick={() => setStep(1)} className="btn-ghost">Back</button>
              <button onClick={saveStep2} className="btn-primary">Continue</button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="card">
            <p className="section-eyebrow mb-2">Step 3</p>
            <h1 className="text-2xl font-extrabold text-ink">Add your first contact</h1>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Name</label>
                <input className="field-input" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Mum" />
              </div>
              <div>
                <label className="field-label">Phone</label>
                <input className="field-input" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="+61 ..." />
              </div>
              <div>
                <label className="field-label">Email</label>
                <input className="field-input" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="name@example.com" />
              </div>
              <div>
                <label className="field-label">Circle</label>
                <select className="field-input" value={cCircle} onChange={(e) => setCCircle(e.target.value as Circle)}>
                  {CIRCLES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Preferred channel</label>
                <select className="field-input" value={cChannel} onChange={(e) => setCChannel(e.target.value as Channel)}>
                  {CHANNELS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Consent status</label>
                <select className="field-input" value={cConsent} onChange={(e) => setCConsent(e.target.value as ConsentStatus)}>
                  {CONSENTS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="field-label">Notes</label>
              <textarea className="field-input" rows={2} value={cNotes} onChange={(e) => setCNotes(e.target.value)} />
            </div>
            <div className="mt-6 flex justify-between">
              <button onClick={() => setStep(2)} className="btn-ghost">Back</button>
              <div className="flex gap-2">
                <button onClick={() => setStep(4)} className="btn-ghost">Skip</button>
                <button onClick={saveStep3} className="btn-primary">Continue</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="card">
            <p className="section-eyebrow mb-2">Step 4</p>
            <h1 className="text-2xl font-extrabold text-ink">Create your first outreach rule</h1>
            <p className="mt-1 text-sm text-ink-muted">You can fine-tune everything later in the Outreach Planner.</p>
            <div className="mt-6">
              <label className="field-label">Rule name</label>
              <input className="field-input" value={ruleName} onChange={(e) => setRuleName(e.target.value)} />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {['Call Mum every Sunday', 'Check in with old friend monthly', 'Follow up with client after 3 days', 'Contact trusted person if I miss check-in'].map((ex) => (
                <button key={ex} onClick={() => setRuleName(ex)} className="rounded-2xl bg-canvas-sunken px-4 py-3 text-left text-sm text-ink-soft hover:bg-white">{ex}</button>
              ))}
            </div>
            {!firstContactId && (
              <p className="mt-4 rounded-2xl bg-amber/10 p-3 text-xs text-amber-deep">Add a contact in the previous step to attach this rule, or continue and set it up later.</p>
            )}
            <div className="mt-6 flex justify-between">
              <button onClick={() => setStep(3)} className="btn-ghost">Back</button>
              <button onClick={saveStep4} className="btn-primary">Continue</button>
            </div>
          </div>
        )}

        {/* Step 5 */}
        {step === 5 && (
          <div className="card text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-freedom-gradient text-2xl text-white shadow-glow">✓</div>
            <h1 className="mt-6 text-2xl font-extrabold text-ink">Your proxy is ready</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              {proxyName || 'Your assistant'} will represent you clearly, follow up reliably, and pause when your presence is unconfirmed.
            </p>
            <div className="mx-auto mt-6 max-w-md rounded-2xl bg-canvas-sunken p-4 text-left text-sm">
              <p className="font-semibold text-ink">First scheduled outreach</p>
              <p className="text-ink-muted">{ruleName} · tomorrow</p>
              <p className="mt-3 font-semibold text-ink">Safety status</p>
              <p className="text-safe-deep">● Normal Mode — you’re checked in</p>
            </div>
            <button onClick={finish} className="btn-primary mt-8 px-8">Go to dashboard</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3 text-left"
    >
      <span className="text-sm font-semibold text-ink-soft">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${value ? 'bg-safe' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${value ? 'left-5' : 'left-0.5'}`} />
      </span>
    </button>
  );
}
