// Summary engine — formats a simulated conversation into a clean, scannable summary card.

import type { SimulatedConversation, UrgencyLevel } from './types';

export function urgencyTone(level: UrgencyLevel): 'safe' | 'amber' | 'alert' {
  switch (level) {
    case 'Low':
      return 'safe';
    case 'Medium':
      return 'amber';
    case 'High':
    case 'Emergency':
      return 'alert';
  }
}

export function needsAttention(level: UrgencyLevel): boolean {
  return level === 'High' || level === 'Emergency';
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export interface FormattedSummary {
  headline: string;
  mood: string;
  keyPoints: string[];
  actionItems: string[];
  urgency: UrgencyLevel;
  followUp: string;
  disclosureAccepted: boolean;
  humanFollowupRequested: boolean;
}

export function formatSummary(conv: SimulatedConversation): FormattedSummary {
  return {
    headline: conv.summary,
    mood: conv.mood,
    keyPoints: conv.key_points,
    actionItems: conv.action_items,
    urgency: conv.urgency_level,
    followUp: conv.follow_up_recommendation,
    disclosureAccepted: conv.disclosure_accepted,
    humanFollowupRequested: conv.recipient_requested_human_followup,
  };
}
