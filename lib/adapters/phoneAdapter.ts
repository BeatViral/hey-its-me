// Phone adapter — STUB. Simulates placing a voice call.
// Later: implement with Twilio Programmable Voice. Note: call recording and
// two-party consent laws may apply in your jurisdiction.

import { mockId, type OutreachAdapter, type OutreachAdapterResult } from './types';

export const phoneAdapter: OutreachAdapter = {
  channel: 'Call',
  isConfigured() {
    return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
  },
  async send(to: string, body: string): Promise<OutreachAdapterResult> {
    // Simulated — no real call is placed in the MVP.
    return {
      ok: true,
      channel: 'Call',
      simulated: !this.isConfigured(),
      externalId: mockId('call'),
      message: `[SIMULATED CALL to ${to}] Opening disclosure: "${body}"`,
    };
  },
};
