// Interview domain store — owns all question/answer/progress state.
// Use selectors to subscribe to individual fields to prevent unnecessary re-renders.

import { create } from 'zustand';
import { INTERVIEW_STATUS, INTERVIEW_MODE } from '../constants/events.js';

const useInterviewStore = create((set, get) => ({
  // --- State ---
  status: INTERVIEW_STATUS.IDLE,
  mode: INTERVIEW_MODE.TEXT,
  currentQuestion: null,     // { question_id: string, text: string }
  streamingText: '',          // accumulates AI_TEXT_STREAM chunks
  answers: [],               // [{ question_id, text, submitted_at }]
  transcript: [],            // [{ role: 'ai'|'user', text, timestamp }]
  progress: { current: 0, total: 0 },
  reportId: null,

  // --- Mutations ---
  setStatus: (status) => set({ status }),
  setMode: (mode) => set({ mode }),

  setCurrentQuestion: (question) =>
    set({
      currentQuestion: question,
      streamingText: '',
    }),

  appendStreamChunk: (chunk) =>
    set((state) => ({ streamingText: state.streamingText + chunk })),

  finalizeQuestion: (question) => {
    const { transcript } = get();
    set({
      currentQuestion: question,
      streamingText: '',
      transcript: [
        ...transcript,
        { role: 'ai', text: question.text, timestamp: new Date().toISOString() },
      ],
    });
  },

  submitAnswer: (questionId, text) => {
    const { answers, transcript } = get();
    const now = new Date().toISOString();
    set({
      answers: [...answers, { question_id: questionId, text, submitted_at: now }],
      transcript: [
        ...transcript,
        { role: 'user', text, timestamp: now },
      ],
    });
  },

  setProgress: ({ current, total }) => set({ progress: { current, total } }),

  complete: (reportId) =>
    set({ status: INTERVIEW_STATUS.COMPLETE, reportId }),

  reset: () =>
    set({
      status: INTERVIEW_STATUS.IDLE,
      mode: INTERVIEW_MODE.TEXT,
      currentQuestion: null,
      streamingText: '',
      answers: [],
      transcript: [],
      progress: { current: 0, total: 0 },
      reportId: null,
    }),
}));

// Fine-grained selectors (prevents full re-render on unrelated state changes)
export const selectStatus = (s) => s.status;
export const selectMode = (s) => s.mode;
export const selectCurrentQuestion = (s) => s.currentQuestion;
export const selectStreamingText = (s) => s.streamingText;
export const selectProgress = (s) => s.progress;
export const selectTranscript = (s) => s.transcript;
export const selectAnswers = (s) => s.answers;
export const selectReportId = (s) => s.reportId;

export default useInterviewStore;
