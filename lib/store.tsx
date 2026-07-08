'use client';

// Client-side app store. Persists to localStorage so the demo feels real without
// a backend. When Supabase env vars are added later, swap these mutators for
// server calls — the shapes already match the schema.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  demoContacts,
  demoConversations,
  demoEscalations,
  demoRules,
  demoUser,
  demoWellness,
} from './mockData';
import type {
  Contact,
  Escalation,
  OutreachRule,
  SimulatedConversation,
  User,
  WellnessCheck,
  WellnessMode,
} from './types';

const STORAGE_KEY = 'hey-its-me-state-v1';

interface AppState {
  user: User;
  contacts: Contact[];
  rules: OutreachRule[];
  wellness: WellnessCheck;
  conversations: SimulatedConversation[];
  escalations: Escalation[];
  onboardingComplete: boolean;
}

function seedState(): AppState {
  return {
    user: demoUser,
    contacts: demoContacts,
    rules: demoRules,
    wellness: demoWellness,
    conversations: demoConversations,
    escalations: demoEscalations,
    onboardingComplete: false,
  };
}

interface StoreContextValue extends AppState {
  ready: boolean;
  updateUser: (patch: Partial<User>) => void;
  addContact: (contact: Contact) => void;
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  addRule: (rule: OutreachRule) => void;
  updateRule: (id: string, patch: Partial<OutreachRule>) => void;
  deleteRule: (id: string) => void;
  addConversation: (conv: SimulatedConversation) => void;
  addEscalation: (esc: Escalation) => void;
  resolveEscalation: (id: string) => void;
  setWellnessMode: (mode: WellnessMode) => void;
  checkIn: () => void;
  updateWellness: (patch: Partial<WellnessCheck>) => void;
  completeOnboarding: () => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(seedState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage may be full/unavailable — non-fatal
    }
  }, [state, ready]);

  const updateUser = useCallback((patch: Partial<User>) => {
    setState((s) => ({ ...s, user: { ...s.user, ...patch } }));
  }, []);

  const addContact = useCallback((contact: Contact) => {
    setState((s) => ({ ...s, contacts: [contact, ...s.contacts] }));
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<Contact>) => {
    setState((s) => ({
      ...s,
      contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...patch, updated_at: new Date().toISOString() } : c)),
    }));
  }, []);

  const deleteContact = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      contacts: s.contacts.filter((c) => c.id !== id),
      rules: s.rules.filter((r) => r.contact_id !== id),
    }));
  }, []);

  const addRule = useCallback((rule: OutreachRule) => {
    setState((s) => ({ ...s, rules: [rule, ...s.rules] }));
  }, []);

  const updateRule = useCallback((id: string, patch: Partial<OutreachRule>) => {
    setState((s) => ({
      ...s,
      rules: s.rules.map((r) => (r.id === id ? { ...r, ...patch, updated_at: new Date().toISOString() } : r)),
    }));
  }, []);

  const deleteRule = useCallback((id: string) => {
    setState((s) => ({ ...s, rules: s.rules.filter((r) => r.id !== id) }));
  }, []);

  const addConversation = useCallback((conv: SimulatedConversation) => {
    setState((s) => ({ ...s, conversations: [conv, ...s.conversations] }));
  }, []);

  const addEscalation = useCallback((esc: Escalation) => {
    setState((s) => ({ ...s, escalations: [esc, ...s.escalations] }));
  }, []);

  const resolveEscalation = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      escalations: s.escalations.map((e) =>
        e.id === id ? { ...e, status: 'resolved', resolved_at: new Date().toISOString() } : e
      ),
    }));
  }, []);

  const setWellnessMode = useCallback((mode: WellnessMode) => {
    setState((s) => ({ ...s, wellness: { ...s.wellness, current_mode: mode, updated_at: new Date().toISOString() } }));
  }, []);

  const checkIn = useCallback(() => {
    const now = new Date();
    const next = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    setState((s) => ({
      ...s,
      wellness: {
        ...s.wellness,
        status: 'checked_in',
        current_mode: 'normal',
        missed_count: 0,
        last_checked_in_at: now.toISOString(),
        next_required_check_in_at: next.toISOString(),
        updated_at: now.toISOString(),
      },
    }));
  }, []);

  const updateWellness = useCallback((patch: Partial<WellnessCheck>) => {
    setState((s) => ({ ...s, wellness: { ...s.wellness, ...patch, updated_at: new Date().toISOString() } }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((s) => ({ ...s, onboardingComplete: true }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(seedState());
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      ready,
      updateUser,
      addContact,
      updateContact,
      deleteContact,
      addRule,
      updateRule,
      deleteRule,
      addConversation,
      addEscalation,
      resolveEscalation,
      setWellnessMode,
      checkIn,
      updateWellness,
      completeOnboarding,
      resetDemo,
    }),
    [
      state,
      ready,
      updateUser,
      addContact,
      updateContact,
      deleteContact,
      addRule,
      updateRule,
      deleteRule,
      addConversation,
      addEscalation,
      resolveEscalation,
      setWellnessMode,
      checkIn,
      updateWellness,
      completeOnboarding,
      resetDemo,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
