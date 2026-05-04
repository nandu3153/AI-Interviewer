// useAudioRecorder — wraps AudioRecorder service, emits USER_AUDIO chunks via WS.
// Disabled automatically when aiSpeaking is true (PRD: no overlap).

import { useState, useRef, useCallback, useEffect } from 'react';
import { AudioRecorder } from '../services/audioService.js';
import websocketService from '../services/websocketService.js';
import useUIStore, { selectAiSpeaking } from '../stores/uiStore.js';
import { CLIENT_EVENTS } from '../constants/events.js';
import logger from '../utils/logger.js';

export function useAudioRecorder() {
  const aiSpeaking = useUIStore(selectAiSpeaking);
  const setUserSpeaking = useUIStore.getState().setUserSpeaking;

  const [isRecording, setIsRecording] = useState(false);
  const [amplitude, setAmplitude] = useState(0);
  const recorderRef = useRef(null);

  // Lazily initialize the recorder
  const getRecorder = useCallback(() => {
    if (!recorderRef.current) {
      recorderRef.current = new AudioRecorder({
        onChunk: (base64, sequence) => {
          websocketService.send(CLIENT_EVENTS.USER_AUDIO, {
            audio_chunk: base64,
            sequence,
          });
        },
        onAmplitude: (amp) => setAmplitude(amp),
      });
    }
    return recorderRef.current;
  }, []);

  const start = useCallback(async () => {
    if (aiSpeaking) {
      logger.warn({ actor: 'useAudioRecorder', action: 'start', status: 'blocked_ai_speaking' });
      return;
    }
    try {
      await getRecorder().start();
      setIsRecording(true);
      setUserSpeaking(true);
    } catch (err) {
      logger.error({
        actor: 'useAudioRecorder',
        action: 'start',
        status: 'error',
        data: { message: err instanceof Error ? err.message : String(err) },
      });
    }
  }, [aiSpeaking, getRecorder, setUserSpeaking]);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    setIsRecording(false);
    setAmplitude(0);
    setUserSpeaking(false);
  }, [setUserSpeaking]);

  // Auto-stop if AI starts speaking mid-recording
  useEffect(() => {
    if (aiSpeaking && isRecording) stop();
  }, [aiSpeaking, isRecording, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
    };
  }, []);

  return { isRecording, amplitude, start, stop };
}
