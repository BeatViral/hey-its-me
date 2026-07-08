// WhatsApp adapter — STUB. Simulates a WhatsApp message.
// Later: implement with the WhatsApp Cloud API (template + session messaging rules apply).

import { mockId, type OutreachAdapter, type OutreachAdapterResult } from './types';

export const whatsappAdapter: OutreachAdapter = {
  channel: 'WhatsApp',
  isConfigured() {
    return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID);
  },
  async send(to: string, body: string): Promise<OutreachAdapterResult> {
    return {
      ok: true,
      channel: 'WhatsApp',
      simulated: !this.isConfigured(),
      externalId: mockId('wa'),
      message: `[SIMULATED WHATSAPP to ${to}] ${body}`,
    };
  },
};
