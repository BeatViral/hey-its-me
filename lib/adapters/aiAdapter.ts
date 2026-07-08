// AI adapter — optional OpenAI integration, DISABLED unless an API key exists.
// With no key configured, the app uses deterministic mock responses from the
// outreach/summary engines. This keeps the MVP fully offline and demo-safe.

import { AGENT_SYSTEM_PROMPT } from '../agentPrompt';

export interface AiAdapterInfo {
  provider: 'mock' | 'openai';
  configured: boolean;
  systemPrompt: string;
}

export function getAiAdapter(): AiAdapterInfo {
  const configured = Boolean(process.env.OPENAI_API_KEY);
  return {
    provider: configured ? 'openai' : 'mock',
    configured,
    systemPrompt: AGENT_SYSTEM_PROMPT,
  };
}

/**
 * generateReply — placeholder for a future real completion call.
 * In the MVP this simply returns null so callers fall back to the mock
 * outreachEngine. When OPENAI_API_KEY is set, wire the real client here.
 */
export async function generateReply(_prompt: string): Promise<string | null> {
  const adapter = getAiAdapter();
  if (!adapter.configured) {
    return null; // Fall back to deterministic mock engine.
  }
  // Intentionally not calling any network API in the MVP.
  return null;
}
