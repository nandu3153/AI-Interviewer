// useAudioPlayer — plays AI_AUDIO URLs, manages aiSpeaking flag in uiStore.
// Subscribes to interviewStore.pendingAudioUrl to trigger playback.

import { useEffect, useRef, useCallback } from 'react';
import { AudioPlayer } from '../services/audioService.js';
import useUIStore from '../stores/uiStore.js';
import useInterviewStore from '../stores/interviewStore.js';
import logger from '../utils/logger.js';

export function useAudioPlayer() {
  const { setAiSpeaking } = useUIStore.getState();
  const playerRef = useRef(null);

  const getPlayer = useCallback(() => {
    if (!playerRef.current) {
      playerRef.current = new AudioPlayer({
        onStart: () => setAiSpeaking(true),
        onEnd: () => setAiSpeaking(false),
        onError: (err) => {
          setAiSpeaking(false);
          logger.error({
            actor: 'useAudioPlayer',
            action: 'playback_error',
            status: 'error',
            data: { message: err.message },
          });
        },
      });
    }
    return playerRef.current;
  }, [setAiSpeaking]);

  // Subscribe to pendingAudioUrl changes in interviewStore
  useEffect(() => {
    const unsub = useInterviewStore.subscribe(
      (state) => state.pendingAudioUrl,
      (url) => {
        if (!url) return;
        // Clear it so we don't replay on re-render
        useInterviewStore.setState({ pendingAudioUrl: null });
        getPlayer().play(url).catch(() => {
          // Error already logged in AudioPlayer; unblock silently
        });
      }
    );
    return () => unsub();
  }, [getPlayer]);

  const stop = useCallback(() => {
    playerRef.current?.stop();
    setAiSpeaking(false);
  }, [setAiSpeaking]);

  // Cleanup
  useEffect(() => {
    return () => {
      playerRef.current?.stop();
    };
  }, []);

  return { stop };
}
