'use client';

import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { AGENT_SYSTEM_PROMPT } from '@/lib/agentPrompt';
import { getAiAdapter } from '@/lib/adapters/aiAdapter';
import type { CommunicationStyle } from '@/lib/types';

const STYLES: CommunicationStyle[] = ['Warm', 'Direct', 'Friendly', 'Professional', 'Gentle', 'Humorous'];

export default function SettingsPage() {
  const { user, updateUser, resetDemo } = useStore();
  const ai = getAiAdapter();

  return (
    <AppShell>
      <PageHeader eyebrow="Settings" title="Proxy identity, disclosure & compliance" />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Proxy identity */}
        <div className="card">
          <p className="section-eyebrow mb-4">Proxy identity</p>
          <div className="space-y-4">
            <div><label className="field-label">Your name</label><input className="field-input" value={user.name} onChange={(e) => updateUser({ name: e.target.value })} /></div>
            <div><label className="field-label">Proxy name</label><input className="field-input" value={user.proxy_name} onChange={(e) => updateUser({ proxy_name: e.target.value })} /></div>
            <div><label className="field-label">Personality</label><textarea className="field-input" rows={2} value={user.personality} onChange={(e) => updateUser({ personality: e.target.value })} /></div>
            <div>
              <label className="field-label">Communication style</label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <button key={s} onClick={() => updateUser({ communication_style: s })} className={`chip ${user.communication_style === s ? 'bg-freedom-gradient text-white' : 'bg-ink/8 text-ink-soft'}`}>{s}</button>
                ))}
              </div>
            </div>
            <div><label className="field-label">Default opening line</label><textarea className="field-input" rows={3} value={user.default_opening_line} onChange={(e) => updateUser({ default_opening_line: e.target.value })} /></div>
          </div>
        </div>

        {/* Trust & Disclosure */}
        <div className="card">
          <p className="section-eyebrow mb-4">Trust &amp; Disclosure</p>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-canvas-sunken p-4">
            <input type="checkbox" checked={user.disclosure_required} onChange={(e) => updateUser({ disclosure_required: e.target.checked })} className="mt-1 h-5 w-5 accent-aurora-indigo" />
            <span className="text-sm text-ink-soft">
              I agree that Hey It’s Me must clearly disclose itself as an AI assistant during outreach.{' '}
              <b className="text-ink">Required — outreach is blocked if disabled.</b>
            </span>
          </label>
          {!user.disclosure_required && (
            <p className="mt-3 rounded-2xl bg-alert/8 p-3 text-sm font-semibold text-alert">Disclosure is off. All outreach simulation is blocked until you re-enable it.</p>
          )}

          <div className="mt-5 space-y-2 text-sm text-ink-soft">
            <Warn>Your proxy must disclose that it is AI.</Warn>
            <Warn>Do not use this app to impersonate someone.</Warn>
            <Warn>Do not contact people who have opted out.</Warn>
            <Warn>For real phone or WhatsApp integrations, call recording and consent laws may apply.</Warn>
          </div>

          <div className="mt-5">
            <p className="field-label">Required AI disclosure script</p>
            <p className="rounded-2xl bg-canvas-sunken p-4 text-sm text-ink-soft">“{user.default_opening_line}”</p>
          </div>
        </div>

        {/* Agent behavior */}
        <div className="card lg:col-span-2">
          <p className="section-eyebrow mb-4">Agent behavior rules (system prompt)</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-ink/95 p-4 text-xs leading-relaxed text-white/90">{AGENT_SYSTEM_PROMPT}</pre>
        </div>

        {/* Integrations */}
        <div className="card">
          <p className="section-eyebrow mb-4">Integrations</p>
          <div className="space-y-2">
            <IntegrationRow name="AI model" status={ai.configured ? 'Connected' : 'Mock mode'} ok={ai.configured} />
            <IntegrationRow name="Phone (Twilio Voice)" status="Stubbed" ok={false} />
            <IntegrationRow name="WhatsApp Cloud API" status="Stubbed" ok={false} />
            <IntegrationRow name="SMS (Twilio)" status="Stubbed" ok={false} />
            <IntegrationRow name="Email (Resend/SMTP)" status="Stubbed" ok={false} />
            <IntegrationRow name="Supabase" status="Mock data" ok={false} />
          </div>
          <p className="mt-4 text-xs text-ink-muted">Adapters simulate behavior in this MVP. Add API keys to enable real integrations later.</p>
        </div>

        {/* Data */}
        <div className="card">
          <p className="section-eyebrow mb-4">Data &amp; privacy</p>
          <div className="space-y-3 text-sm text-ink-soft">
            <Row label="Data retention" value="90 days (placeholder)" />
            <Row label="Recording / transcription" value="Off (placeholder)" />
            <Row label="Voice clone" value="Disabled — disclosure required" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => alert('Export coming soon (placeholder).')}>Export my data</button>
            <button className="btn-ghost text-alert" onClick={() => { if (confirm('Reset the demo to seed data?')) resetDemo(); }}>Reset demo data</button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Warn({ children }: { children: React.ReactNode }) {
  return <p className="flex items-start gap-2 rounded-xl bg-amber/8 px-3 py-2 text-xs text-amber-deep"><span>⚠</span>{children}</p>;
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3"><span className="text-ink-muted">{label}</span><span className="font-semibold text-ink">{value}</span></div>;
}
function IntegrationRow({ name, status, ok }: { name: string; status: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-canvas-sunken px-4 py-3">
      <span className="text-sm font-semibold text-ink-soft">{name}</span>
      <Badge tone={ok ? 'safe' : 'neutral'}>{status}</Badge>
    </div>
  );
}
