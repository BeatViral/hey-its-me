// Email adapter — STUB. Simulates sending an email.
// Later: implement with Resend / SendGrid / SMTP.

import { mockId, type OutreachAdapter, type OutreachAdapterResult } from './types';

export const emailAdapter: OutreachAdapter = {
  channel: 'Email',
  isConfigured() {
    return Boolean(process.env.EMAIL_API_KEY);
  },
  async send(to: string, body: string): Promise<OutreachAdapterResult> {
    return {
      ok: true,
      channel: 'Email',
      simulated: !this.isConfigured(),
      externalId: mockId('email'),
      message: `[SIMULATED EMAIL to ${to}] ${body}`,
    };
  },
};
