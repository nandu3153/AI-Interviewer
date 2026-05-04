// useInterview — orchestrator hook.
// Bridges websocketService ↔ interviewStore + uiStore + sessionStore.
// Returns action creators for the InterviewSession feature component.

import { useEffect, useCallback, useRef } from 'react';
import websocketService from '../services/websocketService.js';
import useInterviewStore from '../stores/interviewStore.js';
import useUIStore from '../stores/uiStore.js';
import useSessionStore from '../stores/sessionStore.js';
import {
  CLIENT_EVENTS,
  SERVER_EVENTS,
  CONNECTION_STATUS,
  INTERVIEW_STATUS,
  INTERVIEW_MODE,
} from '../constants/events.js';
import logger from '../utils/logger.js';

/**
 * @param {{ candidateId: string, jobId: string }} initParams
 */
export function useInterview({ candidateId, jobId }) {
  const { setStatus, setCurrentQuestion, appendStreamChunk, finalizeQuestion,
          setProgress, complete: completeInterview, reset: resetInterview,
          setMode } = useInterviewStore.getState();

  const { setConnectionStatus, setAiThinking, setAiSpeaking, setError } = useUIStore.getState();
  const { initSession, incrementReconnect, resetReconnects } = useSessionStore.getState();

  const registeredRef = useRef(false);

  // ─── Register WS event handlers once ────────────────────────────────────
  useEffect(() => {
    if (registeredRef.current) return;
    registeredRef.current = true;

    const unsubs = [
      websocketService.on(SERVER_EVENTS.AI_THINKING, (payload) => {
        setAiThinking(true);
        logger.debug({ actor: 'useInterview', action: 'AI_THINKING', data: payload });
      }),

      websocketService.on(SERVER_EVENTS.AI_TEXT_STREAM, ({ chunk }) => {
        setAiThinking(false);
        appendStreamChunk(chunk ?? '');
      }),

      websocketService.on(SERVER_EVENTS.AI_QUESTION, (payload) => {
        setAiThinking(false);
        finalizeQuestion(payload);
        logger.info({ actor: 'useInterview', action: 'AI_QUESTION', resource_id: payload.question_id });
      }),

      websocketService.on(SERVER_EVENTS.AI_AUDIO, ({ audio_url }) => {
        // AudioPlayer hook handles actual playback; we emit the URL via store event
        // uiStore.setAiSpeaking is managed by useAudioPlayer
        useInterviewStore.setState({ pendingAudioUrl: audio_url });
      }),

      websocketService.on(SERVER_EVENTS.PROGRESS_UPDATE, ({ current, total }) => {
        setProgress({ current, total });
      }),

      websocketService.on(SERVER_EVENTS.INTERVIEW_COMPLETE, ({ report_id }) => {
        setAiSpeaking(false);
        setAiThinking(false);
        completeInterview(report_id);
        setStatus(INTERVIEW_STATUS.COMPLETE);
        logger.info({ actor: 'useInterview', action: 'INTERVIEW_COMPLETE', resource_id: report_id });
      }),

      websocketService.on(SERVER_EVENTS.ERROR, ({ code, message }) => {
        setError({ code, message });
        logger.error({ actor: 'useInterview', action: 'SERVER_ERROR', status: code, data: { message } });
      }),
    ];

    return () => {
      unsubs.forEach((fn) => fn());
      registeredRef.current = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Actions ─────────────────────────────────────────────────────────────

  const startInterview = useCallback(
    (mode = INTERVIEW_MODE.TEXT) => {
      setMode(mode);
      setStatus(INTERVIEW_STATUS.CONNECTING);
      setConnectionStatus(CONNECTION_STATUS.CONNECTING);

      websocketService.connect({
        onConnect: () => {
          setConnectionStatus(CONNECTION_STATUS.CONNECTED);
          resetReconnects();
          const { sessionId } = useSessionStore.getState();
          initSession({ sessionId: sessionId ?? crypto.randomUUID(), candidateId, jobId });
          websocketService.send(CLIENT_EVENTS.START_INTERVIEW, {
            candidate_id: candidateId,
            job_id: jobId,
            mode,
          });
          setStatus(INTERVIEW_STATUS.ACTIVE);
          logger.info({ actor: 'useInterview', action: 'START_INTERVIEW', resource_id: jobId });
        },
        onDisconnect: () => {
          setConnectionStatus(CONNECTION_STATUS.DISCONNECTED);
          setAiSpeaking(false);
          setAiThinking(false);
        },
        onReconnectAttempt: (n) => {
          incrementReconnect();
          setConnectionStatus(CONNECTION_STATUS.RECONNECTING);
          logger.info({ actor: 'useInterview', action: 'reconnect_attempt', data: { n } });
        },
      });
    },
    [candidateId, jobId, setConnectionStatus, setMode, setStatus, initSession, resetReconnects, incrementReconnect, setAiSpeaking, setAiThinking]
  );

  const submitTextAnswer = useCallback(
    (text) => {
      const { currentQuestion } = useInterviewStore.getState();
      if (!currentQuestion) return;
      useInterviewStore.getState().submitAnswer(currentQuestion.question_id, text);
      websocketService.send(CLIENT_EVENTS.USER_ANSWER, { text });
      logger.info({ actor: 'useInterview', action: 'USER_ANSWER', resource_id: currentQuestion.question_id });
    },
    []
  );

  const endInterview = useCallback(() => {
    websocketService.disconnect();
    resetInterview();
    setConnectionStatus(CONNECTION_STATUS.DISCONNECTED);
    logger.info({ actor: 'useInterview', action: 'END_INTERVIEW', status: 'ok' });
  }, [resetInterview, setConnectionStatus]);

  return { startInterview, submitTextAnswer, endInterview };
}
