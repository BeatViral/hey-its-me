// Outreach simulation engine. Produces deterministic mock conversations based on
// the contact's circle so the Call Room feels real without any live integration.

import { buildOpeningDisclosure, buildSafetyDisclosure } from './agentPrompt';
import type {
  Contact,
  OutreachRule,
  SimulatedConversation,
  TranscriptLine,
  UrgencyLevel,
  User,
} from './types';

interface SimResult {
  transcript: TranscriptLine[];
  summary: string;
  keyPoints: string[];
  mood: string;
  sentiment: string;
  urgency: UrgencyLevel;
  actionItems: string[];
  followUp: string;
  disclosureAccepted: boolean;
  recipientRequestedHumanFollowup: boolean;
  recipientRequestedStop: boolean;
}

function firstName(name: string): string {
  return name.split(' ')[0] || name;
}

function familyScript(user: User, contact: Contact, opening: string): SimResult {
  const cn = firstName(contact.name);
  return {
    transcript: [
      { speaker: 'AI', text: opening },
      { speaker: 'Contact', text: 'Oh — yes, that’s fine, go ahead.' },
      {
        speaker: 'AI',
        text: `Thank you. ${user.name} wanted me to check in and see how you're doing, and whether there's anything they should personally follow up on.`,
      },
      { speaker: 'Contact', text: `I’m okay, love. Just a little tired. Tell ${firstName(user.name)} I miss them.` },
      {
        speaker: 'AI',
        text: 'I’ll pass that along. Is there anything urgent, or anything you’d prefer they call you directly about?',
      },
      { speaker: 'Contact', text: 'No emergency. Just ask them to call me this weekend if they can.' },
      { speaker: 'AI', text: `Of course. I’ll make sure ${user.name} knows. Take care, and I’ll let them know you’re thinking of them.` },
    ],
    summary: `Warm check-in with ${cn}. They’re doing okay but a little tired and miss ${firstName(user.name)}. They’d love a personal call this weekend.`,
    keyPoints: ['Doing okay, slightly tired', `Misses ${firstName(user.name)}`, 'Wants a personal call this weekend'],
    mood: 'Warm, a little tired',
    sentiment: 'Positive',
    urgency: 'Low',
    actionItems: [`${firstName(user.name)} should call ${cn} personally this weekend`],
    followUp: 'Recommend a personal call within the next few days.',
    disclosureAccepted: true,
    recipientRequestedHumanFollowup: true,
    recipientRequestedStop: false,
  };
}

function oldFriendScript(user: User, contact: Contact, opening: string): SimResult {
  const cn = firstName(contact.name);
  return {
    transcript: [
      { speaker: 'AI', text: opening },
      { speaker: 'Contact', text: 'Yeah, that’s fine.' },
      {
        speaker: 'AI',
        text: `Thanks. ${user.name} wanted to know how you’ve been and whether there’s anything they should personally follow up on.`,
      },
      { speaker: 'Contact', text: `I’m good, just busy. Tell ${firstName(user.name)} I was asking about the project.` },
      { speaker: 'AI', text: 'I’ll let them know. Anything urgent, or anything you’d prefer they call you directly about?' },
      { speaker: 'Contact', text: 'No, just tell them to call on the weekend.' },
      { speaker: 'AI', text: 'Got it. I’ll pass that on. Great to catch you.' },
    ],
    summary: `Friendly, casual check-in with ${cn}. Busy but well. Asked about the project and wants a weekend call.`,
    keyPoints: ['Doing well, busy', 'Asked about the project', 'Prefers a weekend call'],
    mood: 'Warm, busy',
    sentiment: 'Positive',
    urgency: 'Low',
    actionItems: [`${firstName(user.name)} should call ${cn} personally this weekend`],
    followUp: 'A quick personal call over the weekend would keep this relationship warm.',
    disclosureAccepted: true,
    recipientRequestedHumanFollowup: true,
    recipientRequestedStop: false,
  };
}

function serviceScript(user: User, contact: Contact, opening: string): SimResult {
  const cn = contact.name;
  return {
    transcript: [
      { speaker: 'AI', text: opening },
      { speaker: 'Contact', text: 'Sure, how can I help?' },
      {
        speaker: 'AI',
        text: `Thank you. ${user.name} asked me to follow up regarding their recent enquiry with ${cn}. Could you let me know the current status?`,
      },
      { speaker: 'Contact', text: 'Yes — that’s ready now. They can come by any time before 6pm.' },
      { speaker: 'AI', text: 'That’s helpful. Is there anything they need to bring or confirm beforehand?' },
      { speaker: 'Contact', text: 'Just a reference number. Otherwise all good.' },
      { speaker: 'AI', text: 'Understood. I’ll pass on that it’s ready and to bring the reference number. Thank you for your help.' },
    ],
    summary: `Practical follow-up with ${cn}. The item/service is ready; pickup available before 6pm. Bring a reference number.`,
    keyPoints: ['Ready now', 'Available before 6pm', 'Bring reference number'],
    mood: 'Neutral, helpful',
    sentiment: 'Neutral',
    urgency: 'Medium',
    actionItems: [`Collect from ${cn} before 6pm`, 'Bring reference number'],
    followUp: 'No personal call needed — action is clear.',
    disclosureAccepted: true,
    recipientRequestedHumanFollowup: false,
    recipientRequestedStop: false,
  };
}

function businessScript(user: User, contact: Contact, opening: string): SimResult {
  const cn = firstName(contact.name);
  return {
    transcript: [
      { speaker: 'AI', text: opening },
      { speaker: 'Contact', text: 'Yes, of course.' },
      {
        speaker: 'AI',
        text: `Thank you. ${user.name} asked me to follow up on the proposal shared last week and check if you have any questions.`,
      },
      { speaker: 'Contact', text: 'We reviewed it — looks strong. We’d like to discuss timelines and pricing next.' },
      { speaker: 'AI', text: 'Noted. Would you prefer a call with them directly to go through timelines and pricing?' },
      { speaker: 'Contact', text: 'Yes, a call this week would be ideal.' },
      { speaker: 'AI', text: `I’ll let ${user.name} know and have them reach out to arrange a call this week.` },
    ],
    summary: `Professional follow-up with ${cn}. Proposal well received; they want to discuss timelines and pricing on a direct call this week.`,
    keyPoints: ['Proposal reviewed positively', 'Wants to discuss timelines + pricing', 'Prefers a direct call this week'],
    mood: 'Professional, positive',
    sentiment: 'Positive',
    urgency: 'Medium',
    actionItems: [`${firstName(user.name)} to schedule a pricing/timeline call this week`],
    followUp: 'Warm lead — schedule a direct call promptly.',
    disclosureAccepted: true,
    recipientRequestedHumanFollowup: true,
    recipientRequestedStop: false,
  };
}

function safetyScript(user: User, contact: Contact): SimResult {
  const cn = firstName(contact.name);
  const disclosure = buildSafetyDisclosure(user, contact);
  return {
    transcript: [
      { speaker: 'AI', text: disclosure },
      { speaker: 'Contact', text: 'Oh — okay. I’ll try calling them right now.' },
      {
        speaker: 'AI',
        text: `Thank you, ${cn}. If you reach them, no further action is needed. If not, please let their other trusted contacts know.`,
      },
      { speaker: 'Contact', text: 'Understood. I’ll check on them.' },
    ],
    summary: `Cautious safety alert sent to trusted contact ${cn}. Asked them to reach ${firstName(user.name)} directly.`,
    keyPoints: [`${firstName(user.name)} missed a scheduled check-in`, `${cn} will attempt to reach them`],
    mood: 'Calm, cautious',
    sentiment: 'Concerned',
    urgency: 'High',
    actionItems: [`${cn} to reach ${firstName(user.name)} directly`, 'Confirm safety once reached'],
    followUp: 'Escalate to next trusted contact if not confirmed within the escalation window.',
    disclosureAccepted: true,
    recipientRequestedHumanFollowup: false,
    recipientRequestedStop: false,
  };
}

export function simulateConversation(
  user: User,
  contact: Contact,
  rule: OutreachRule | null
): SimulatedConversation {
  const opening = buildOpeningDisclosure(user, rule ?? undefined);

  let result: SimResult;
  if (rule?.rule_type === 'Safety escalation' || contact.is_trusted_safety_contact) {
    result = safetyScript(user, contact);
  } else {
    switch (contact.circle) {
      case 'Family':
        result = familyScript(user, contact, opening);
        break;
      case 'Old Friends':
      case 'Close Friends':
      case 'Community':
        result = oldFriendScript(user, contact, opening);
        break;
      case 'Services':
      case 'Health / Care':
        result = serviceScript(user, contact, opening);
        break;
      case 'Business':
        result = businessScript(user, contact, opening);
        break;
      default:
        result = oldFriendScript(user, contact, opening);
    }
  }

  const now = new Date();
  const started = new Date(now.getTime() - 3 * 60 * 1000);
  const duration = 90 + result.transcript.length * 12;

  return {
    id: `conv_${Math.random().toString(36).slice(2, 10)}`,
    user_id: user.id,
    contact_id: contact.id,
    outreach_rule_id: rule?.id ?? null,
    channel: contact.preferred_channel,
    started_at: started.toISOString(),
    ended_at: now.toISOString(),
    duration_seconds: duration,
    transcript: result.transcript,
    disclosure_accepted: result.disclosureAccepted,
    recipient_requested_stop: result.recipientRequestedStop,
    recipient_requested_human_followup: result.recipientRequestedHumanFollowup,
    urgency_level: result.urgency,
    mood: result.mood,
    sentiment: result.sentiment,
    summary: result.summary,
    key_points: result.keyPoints,
    action_items: result.actionItems,
    follow_up_recommendation: result.followUp,
    created_at: now.toISOString(),
  };
}
