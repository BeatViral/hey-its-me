// SMS adapter — STUB. Simulates sending an SMS.
// Later: implement with Twilio Programmable Messaging.

import { mockId, type OutreachAdapter, type OutreachAdapterResult } from './types';

export const smsAdapter: OutreachAdapter = {
  channel: 'SMS',
  isConfigured() {
    return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_MESSAGING_SID);
  },
  async send(to: string, body: string): Promise<OutreachAdapterResult> {
    return {
      ok: true,
      channel: 'SMS',
      simulated: !this.isConfigured(),
      externalId: mockId('sms'),
      message: `[SIMULATED SMS to ${to}] ${body}`,
    };
  },
};
