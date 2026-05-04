// UI domain store — owns all transient visual state.
// Never store business logic here.

import { create } from 'zustand';
import { CONNECTION_STATUS } from '../constants/events.js';

const useUIStore = create((set) => ({
  // --- State ---
  connectionStatus: CONNECTION_STATUS.DISCONNECTED,
  aiThinking: false,
  aiSpeaking: false,
  userSpeaking: false,
  error: null,            // { code: string, message: string } | null
  confirmEndOpen: false,  // end-interview confirmation modal

  // --- Mutations ---
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setAiThinking: (aiThinking) => set({ aiThinking }),
  setAiSpeaking: (aiSpeaking) => set({ aiSpeaking }),
  setUserSpeaking: (userSpeaking) => set({ userSpeaking }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  openConfirmEnd: () => set({ confirmEndOpen: true }),
  closeConfirmEnd: () => set({ confirmEndOpen: false }),
}));

// Selectors
export const selectConnectionStatus = (s) => s.connectionStatus;
export const selectAiThinking = (s) => s.aiThinking;
export const selectAiSpeaking = (s) => s.aiSpeaking;
export const selectUserSpeaking = (s) => s.userSpeaking;
export const selectError = (s) => s.error;
export const selectConfirmEndOpen = (s) => s.confirmEndOpen;

export default useUIStore;
