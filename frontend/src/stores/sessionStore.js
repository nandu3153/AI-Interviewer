// Session domain store — owns identity/connection credentials.
// Persisted to sessionStorage so reconnects can restore state.

import { create } from 'zustand';

const SESSION_KEY = 'hireminds_session';

/** Load persisted fields from sessionStorage (if available). */
function loadPersistedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors
  }
  return {};
}

/** Pick only fields safe to persist. */
function persistSession(state) {
  try {
    const { sessionId, candidateId, jobId } = state;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ sessionId, candidateId, jobId }));
  } catch {
    // storage quota / private mode — non-fatal
  }
}

const persisted = loadPersistedSession();

const useSessionStore = create((set, get) => ({
  // --- State ---
  sessionId: persisted.sessionId ?? null,
  candidateId: persisted.candidateId ?? null,
  jobId: persisted.jobId ?? null,
  reconnectAttempts: 0,

  // --- Mutations ---
  initSession: ({ sessionId, candidateId, jobId }) => {
    const next = { sessionId, candidateId, jobId, reconnectAttempts: 0 };
    set(next);
    persistSession(next);
  },

  incrementReconnect: () => {
    const next = { reconnectAttempts: get().reconnectAttempts + 1 };
    set(next);
  },

  resetReconnects: () => set({ reconnectAttempts: 0 }),

  clearSession: () => {
    sessionStorage.removeItem(SESSION_KEY);
    set({ sessionId: null, candidateId: null, jobId: null, reconnectAttempts: 0 });
  },
}));

// Selectors
export const selectSessionId = (s) => s.sessionId;
export const selectCandidateId = (s) => s.candidateId;
export const selectJobId = (s) => s.jobId;
export const selectReconnectAttempts = (s) => s.reconnectAttempts;

export default useSessionStore;
