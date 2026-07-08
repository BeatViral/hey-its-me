import type {
  Circle,
  ConsentStatus,
  RelationshipTemperature,
  UrgencyLevel,
  WellnessMode,
} from '@/lib/types';

type Tone = 'indigo' | 'amber' | 'safe' | 'alert' | 'neutral' | 'violet';

const toneClasses: Record<Tone, string> = {
  indigo: 'bg-aurora-indigo/10 text-aurora-indigo',
  violet: 'bg-aurora-violet/10 text-aurora-violet',
  amber: 'bg-amber/15 text-amber-deep',
  safe: 'bg-safe/15 text-safe-deep',
  alert: 'bg-alert/12 text-alert',
  neutral: 'bg-ink/8 text-ink-soft',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`chip ${toneClasses[tone]}`}>{children}</span>;
}

export function TemperatureBadge({ value }: { value: RelationshipTemperature }) {
  const tone: Tone =
    value === 'Warm' ? 'safe' : value === 'Needs follow-up' ? 'amber' : value === 'At risk' ? 'alert' : 'neutral';
  return <Badge tone={tone}>{value}</Badge>;
}

export function ConsentBadge({ value }: { value: ConsentStatus }) {
  const tone: Tone = value === 'Consented' ? 'safe' : value === 'Do not contact' ? 'alert' : 'amber';
  return <Badge tone={tone}>{value}</Badge>;
}

export function CircleBadge({ value }: { value: Circle }) {
  const tone: Tone =
    value === 'Do Not Contact' ? 'alert' : value === 'Trusted Safety Circle' ? 'violet' : 'indigo';
  return <Badge tone={tone}>{value}</Badge>;
}

export function UrgencyBadge({ value }: { value: UrgencyLevel }) {
  const tone: Tone =
    value === 'Low' ? 'safe' : value === 'Medium' ? 'amber' : 'alert';
  return <Badge tone={tone}>{value} urgency</Badge>;
}

export function ModeBadge({ value }: { value: WellnessMode }) {
  if (value === 'normal') return <Badge tone="safe">● Normal Mode</Badge>;
  if (value === 'paused') return <Badge tone="amber">● Paused Mode</Badge>;
  return <Badge tone="alert">● Safety Escalation</Badge>;
}
