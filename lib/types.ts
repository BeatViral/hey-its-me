// Core domain types for Hey It's Me.
// These mirror the Supabase schema in /supabase/schema.sql so the app can run
// on mock data now and switch to a real backend later without shape changes.

export type CommunicationStyle =
  | 'Warm'
  | 'Direct'
  | 'Friendly'
  | 'Professional'
  | 'Gentle'
  | 'Humorous';

export type Circle =
  | 'Family'
  | 'Close Friends'
  | 'Old Friends'
  | 'Business'
  | 'Services'
  | 'Health / Care'
  | 'Community'
  | 'Do Not Contact'
  | 'Trusted Safety Circle';

export type Channel = 'Call' | 'SMS' | 'WhatsApp' | 'Email';

export type ConsentStatus = 'Unknown' | 'Consented' | 'Do not contact';

export type RelationshipTemperature =
  | 'Warm'
  | 'Needs follow-up'
  | 'At risk'
  | 'Do not contact';

export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Emergency';

export type WellnessMode = 'normal' | 'paused' | 'safety_escalation';

export type RuleType =
  | 'Relationship check-in'
  | 'Life admin follow-up'
  | 'Business follow-up'
  | 'Safety escalation'
  | 'Birthday / occasion'
  | 'Custom';

export type Frequency =
  | 'Once'
  | 'Daily'
  | 'Weekly'
  | 'Monthly'
  | 'Quarterly'
  | 'Custom';

export type TimeWindow = 'Morning' | 'Afternoon' | 'Evening';

export interface User {
  id: string;
  name: string;
  email: string;
  proxy_name: string;
  personality: string;
  communication_style: CommunicationStyle;
  default_opening_line: string;
  disclosure_required: boolean;
  created_at: string;
}

export interface Contact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email: string;
  relationship_type: string;
  circle: Circle;
  preferred_channel: Channel;
  consent_status: ConsentStatus;
  relationship_temperature: RelationshipTemperature;
  last_real_contact_at: string | null;
  last_ai_contact_at: string | null;
  next_outreach_at: string | null;
  notes: string;
  is_trusted_safety_contact: boolean;
  do_not_contact: boolean;
  created_at: string;
  updated_at: string;
}

export interface OutreachRule {
  id: string;
  user_id: string;
  contact_id: string;
  rule_name: string;
  rule_type: RuleType;
  frequency: Frequency;
  time_window: TimeWindow;
  requires_approval: boolean;
  pause_if_user_unconfirmed: boolean;
  escalation_enabled: boolean;
  conversation_goal: string;
  opening_script: string;
  questions_to_ask: string[];
  things_to_avoid: string[];
  summary_format: string;
  active: boolean;
  next_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WellnessCheck {
  id: string;
  user_id: string;
  status: string;
  last_checked_in_at: string;
  next_required_check_in_at: string;
  missed_count: number;
  current_mode: WellnessMode;
  daily_required: boolean;
  weekly_required: boolean;
  pause_on_miss: boolean;
  escalation_delay_hours: 12 | 24 | 48 | 72;
  grace_period_hours: number;
  created_at: string;
  updated_at: string;
}

export interface TranscriptLine {
  speaker: 'AI' | 'Contact';
  text: string;
}

export interface SimulatedConversation {
  id: string;
  user_id: string;
  contact_id: string;
  outreach_rule_id: string | null;
  channel: Channel;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  transcript: TranscriptLine[];
  disclosure_accepted: boolean;
  recipient_requested_stop: boolean;
  recipient_requested_human_followup: boolean;
  urgency_level: UrgencyLevel;
  mood: string;
  sentiment: string;
  summary: string;
  key_points: string[];
  action_items: string[];
  follow_up_recommendation: string;
  created_at: string;
}

export interface Escalation {
  id: string;
  user_id: string;
  contact_id: string | null;
  escalation_type: string;
  severity: UrgencyLevel;
  message: string;
  status: 'open' | 'resolved';
  created_at: string;
  resolved_at: string | null;
}

export interface OutreachDecision {
  allowed: boolean;
  reason?: string;
  mode: WellnessMode;
  warnings: string[];
  requiresApproval: boolean;
}
