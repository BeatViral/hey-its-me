// Shared adapter result contract. Real integrations (Twilio, WhatsApp Cloud API,
// SMTP, etc.) can implement this interface later without changing the app.

export interface OutreachAdapterResult {
  ok: boolean;
  channel: 'Call' | 'SMS' | 'WhatsApp' | 'Email';
  simulated: boolean;
  externalId: string;
  message: string;
}

export interface OutreachAdapter {
  readonly channel: 'Call' | 'SMS' | 'WhatsApp' | 'Email';
  send(to: string, body: string): Promise<OutreachAdapterResult>;
  isConfigured(): boolean;
}

export function mockId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
