// WebSocket event type enums — strict typed constants for all messages.

/** CLIENT → SERVER events */
export const CLIENT_EVENTS = Object.freeze({
  START_INTERVIEW: 'START_INTERVIEW',
  USER_ANSWER: 'USER_ANSWER',
  USER_AUDIO: 'USER_AUDIO',
  PING: 'PING',
  END_INTERVIEW: 'END_INTERVIEW',
});

/** SERVER → CLIENT events */
export const SERVER_EVENTS = Object.freeze({
  AI_THINKING: 'AI_THINKING',
  AI_TEXT_STREAM: 'AI_TEXT_STREAM',
  AI_QUESTION: 'AI_QUESTION',
  AI_AUDIO: 'AI_AUDIO',
  PROGRESS_UPDATE: 'PROGRESS_UPDATE',
  INTERVIEW_COMPLETE: 'INTERVIEW_COMPLETE',
  PONG: 'PONG',
  ERROR: 'ERROR',
});

/** Interview modes */
export const INTERVIEW_MODE = Object.freeze({
  VOICE: 'voice',
  TEXT: 'text',
});

/** Interview status states (internal FSM) */
export const INTERVIEW_STATUS = Object.freeze({
  IDLE: 'idle',
  CONNECTING: 'connecting',
  ACTIVE: 'active',
  COMPLETE: 'complete',
  ERROR: 'error',
});

/** Connection status */
export const CONNECTION_STATUS = Object.freeze({
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  RECONNECTING: 'reconnecting',
});

/** Audio chunk constraints */
export const AUDIO_CONSTRAINTS = Object.freeze({
  MAX_CHUNK_BYTES: 256 * 1024, // 256 KB per PRD
  MIME_TYPE: 'audio/webm;codecs=opus',
  SAMPLE_RATE: 16000,
});

/** WS heartbeat interval ms */
export const HEARTBEAT_INTERVAL_MS = 15_000;

/** LLM timeout threshold ms — matches PRD: initial response >2s → send AI_THINKING */
export const LLM_FEEDBACK_TIMEOUT_MS = 2_000;

/** Max reconnect attempts before giving up */
export const MAX_RECONNECT_ATTEMPTS = 5;
