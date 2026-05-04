// MicControl — push-to-talk microphone button with waveform.
// Only visible in voice mode. Blocked during AI speech.

import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudioRecorder } from '../../hooks/useAudioRecorder.js';
import useUIStore, { selectAiSpeaking } from '../../stores/uiStore.js';
import useInterviewStore, { selectStatus } from '../../stores/interviewStore.js';
import { INTERVIEW_STATUS } from '../../constants/events.js';
import WaveformVisualizer from '../ui/WaveformVisualizer.jsx';
import Typography from '../ui/Typography.jsx';

const MotionButton = motion.button;
const MotionSvg = motion.svg;

const MicControl = React.memo(function MicControl() {
  const { isRecording, amplitude, start, stop } = useAudioRecorder();
  const aiSpeaking = useUIStore(selectAiSpeaking);
  const status = useInterviewStore(selectStatus);
  const isInterviewActive = status === INTERVIEW_STATUS.ACTIVE;
  const isDisabled = aiSpeaking || !isInterviewActive;

  const handleToggle = useCallback(() => {
    if (isDisabled) return;
    if (isRecording) stop();
    else start();
  }, [isDisabled, isRecording, start, stop]);

  return (
    <motion.div
      layout
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <div style={{ width: '200px', height: '40px' }}>
        <WaveformVisualizer
          amplitude={amplitude}
          active={isRecording}
          color={isRecording ? '#7353F6' : '#4B5563'}
        />
      </div>

      <MotionButton
        id="mic-toggle-btn"
        onClick={handleToggle}
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.94 }}
        whileHover={isDisabled ? undefined : { scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        aria-pressed={isRecording}
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          border: 'none',
          background: isDisabled
            ? 'rgba(255,255,255,0.06)'
            : isRecording
            ? 'linear-gradient(135deg, #F43F5E, #7353F6)'
            : 'linear-gradient(135deg, #7353F6, #00CCFF)',
          boxShadow: isRecording
            ? '0 0 30px rgba(244,63,94,0.5)'
            : isDisabled
            ? 'none'
            : '0 0 20px rgba(115,83,246,0.4)',
          cursor: isDisabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isDisabled ? '#4B5563' : 'white',
          transition: 'background 0.3s, box-shadow 0.3s',
          flexShrink: 0,
        }}
      >
        <AnimatePresence mode="wait">
          {isRecording ? (
            <MotionSvg
              key="stop"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              width="24" height="24" viewBox="0 0 24 24" fill="currentColor"
            >
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </MotionSvg>
          ) : (
            <MotionSvg
              key="mic"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              width="24" height="24" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
            </MotionSvg>
          )}
        </AnimatePresence>
      </MotionButton>

      <Typography variant="caption">
        {isDisabled && aiSpeaking
          ? 'AI is speaking…'
          : isRecording
          ? 'Recording — click to stop'
          : 'Click to speak'}
      </Typography>
    </motion.div>
  );
});

export default MicControl;
