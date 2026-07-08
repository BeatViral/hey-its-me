// Safety engine — the ethical backbone of Hey It's Me.
// "Your agent should never pretend life is normal when you have not checked in."

import type {
  Contact,
  OutreachDecision,
  OutreachRule,
  User,
  WellnessCheck,
  WellnessMode,
} from './types';

export function isCheckInOverdue(wellness: WellnessCheck, now: Date = new Date()): boolean {
  const due = new Date(wellness.next_required_check_in_at).getTime();
  const graceMs = (wellness.grace_period_hours || 0) * 60 * 60 * 1000;
  return now.getTime() > due + graceMs;
}

export function resolveMode(wellness: WellnessCheck, now: Date = new Date()): WellnessMode {
  // An explicit mode always wins (e.g. user manually activated safety mode).
  if (wellness.current_mode === 'safety_escalation') return 'safety_escalation';
  if (wellness.current_mode === 'paused') return 'paused';

  if (!isCheckInOverdue(wellness, now)) return 'normal';

  // Overdue: escalate based on how long past the escalation delay we are.
  const due = new Date(wellness.next_required_check_in_at).getTime();
  const hoursOverdue = (now.getTime() - due) / (1000 * 60 * 60);
  if (hoursOverdue >= wellness.escalation_delay_hours) return 'safety_escalation';
  return wellness.pause_on_miss ? 'paused' : 'normal';
}

/**
 * canRunOutreach — the single gate every outreach must pass through.
 */
export function canRunOutreach(
  user: User,
  contact: Contact,
  rule: OutreachRule | null,
  wellness: WellnessCheck,
  now: Date = new Date()
): OutreachDecision {
  const warnings: string[] = [];
  const mode = resolveMode(wellness, now);

  // 1. Disclosure must be enabled globally.
  if (!user.disclosure_required) {
    return {
      allowed: false,
      reason: 'Outreach blocked because AI disclosure is disabled. Enable disclosure in Settings.',
      mode,
      warnings,
      requiresApproval: false,
    };
  }

  // 2. Do-not-contact controls.
  if (contact.do_not_contact) {
    return {
      allowed: false,
      reason: 'Outreach blocked because this contact is marked Do Not Contact.',
      mode,
      warnings,
      requiresApproval: false,
    };
  }
  if (contact.consent_status === 'Do not contact') {
    return {
      allowed: false,
      reason: 'Outreach blocked because this contact has opted out (consent: Do not contact).',
      mode,
      warnings,
      requiresApproval: false,
    };
  }

  const isSafetyRule = rule?.rule_type === 'Safety escalation';

  // 3. Safety escalation mode — only trusted safety contacts, only safety outreach.
  if (mode === 'safety_escalation') {
    if (!contact.is_trusted_safety_contact) {
      return {
        allowed: false,
        reason:
          'Safety Mode is active. Only trusted safety contacts can be reached until you check in.',
        mode,
        warnings,
        requiresApproval: false,
      };
    }
    warnings.push('Safety Mode active — this is a cautious safety outreach only.');
    return { allowed: true, mode, warnings, requiresApproval: false };
  }

  // 4. Paused mode — block non-safety outreach.
  if (mode === 'paused' && !isSafetyRule) {
    return {
      allowed: false,
      reason:
        'Outreach paused because you have not completed your wellness check-in. Only urgent/admin or safety outreach is allowed.',
      mode,
      warnings,
      requiresApproval: false,
    };
  }

  // 5. Per-rule pause on unconfirmed presence.
  if (rule?.pause_if_user_unconfirmed && isCheckInOverdue(wellness, now) && !isSafetyRule) {
    return {
      allowed: false,
      reason:
        'Outreach paused because your presence is unconfirmed and this rule pauses when you miss a check-in.',
      mode,
      warnings,
      requiresApproval: false,
    };
  }

  // 6. Consent still unknown — allow but warn.
  if (contact.consent_status === 'Unknown') {
    warnings.push('This contact has not confirmed consent yet — the AI will ask permission first.');
  }

  // 7. Approval gate.
  const requiresApproval = rule?.requires_approval ?? true;

  return {
    allowed: true,
    reason: requiresApproval ? 'Outreach requires your approval before sending.' : undefined,
    mode,
    warnings,
    requiresApproval,
  };
}

export function modeLabel(mode: WellnessMode): string {
  switch (mode) {
    case 'normal':
      return 'Normal Mode';
    case 'paused':
      return 'Paused Mode';
    case 'safety_escalation':
      return 'Safety Escalation Mode';
  }
}
