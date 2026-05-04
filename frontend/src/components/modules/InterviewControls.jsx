// InterviewControls — Start/End buttons + connection status badge.

import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useUIStore, { selectConnectionStatus, selectConfirmEndOpen, selectError } from '../../stores/uiStore.js';
import useInterviewStore, { selectStatus } from '../../stores/interviewStore.js';
import { INTERVIEW_STATUS, INTERVIEW_MODE, CONNECTION_STATUS } from '../../constants/events.js';
import Button from '../ui/Button.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import Typography from '../ui/Typography.jsx';
import Card from '../ui/Card.jsx';

const MotionDiv = motion.div;

/**
 * @param {{
 *   onStart: (mode: string) => void,
 *   onEnd: () => void,
 * }} props
 */
const InterviewControls = React.memo(function InterviewControls({ onStart, onEnd }) {
  const connectionStatus = useUIStore(selectConnectionStatus);
  const confirmOpen = useUIStore(selectConfirmEndOpen);
  const error = useUIStore(selectError);
  const interviewStatus = useInterviewStore(selectStatus);
  const { openConfirmEnd, closeConfirmEnd, clearError } = useUIStore.getState();

  const isIdle = interviewStatus === INTERVIEW_STATUS.IDLE;
  const isActive = interviewStatus === INTERVIEW_STATUS.ACTIVE;
  const isConnecting =
    interviewStatus === INTERVIEW_STATUS.CONNECTING ||
    connectionStatus === CONNECTION_STATUS.CONNECTING;

  const badgeStatus = (() => {
    if (connectionStatus === CONNECTION_STATUS.RECONNECTING) return 'reconnecting';
    if (connectionStatus === CONNECTION_STATUS.CONNECTED && isActive) return 'connected';
    if (isConnecting) return 'connecting';
    return connectionStatus;
  })();

  const handleStartText = useCallback(() => onStart(INTERVIEW_MODE.TEXT), [onStart]);
  const handleStartVoice = useCallback(() => onStart(INTERVIEW_MODE.VOICE), [onStart]);
  const handleConfirmEnd = useCallback(() => {
    closeConfirmEnd();
    onEnd();
  }, [closeConfirmEnd, onEnd]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <StatusBadge status={badgeStatus} />
      </div>

      <AnimatePresence>
        {error && (
          <MotionDiv
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(244,63,94,0.12)',
              border: '1px solid rgba(244,63,94,0.3)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <Typography variant="caption" style={{ color: '#F43F5E' }}>
              {error.message ?? 'An error occurred. Please retry.'}
            </Typography>
            <button
              onClick={clearError}
              style={{ background: 'none', border: 'none', color: '#F43F5E', cursor: 'pointer', padding: '2px', fontSize: '16px', lineHeight: 1 }}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </MotionDiv>
        )}
      </AnimatePresence>

      {isIdle && (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button
            id="start-text-interview-btn"
            variant="primary"
            size="lg"
            onClick={handleStartText}
            loading={isConnecting}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            Start Interview (Text)
          </Button>
          <Button
            id="start-voice-interview-btn"
            variant="outline"
            size="lg"
            onClick={handleStartVoice}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
            Start Interview (Voice)
          </Button>
        </div>
      )}

      {isActive && (
        <Button id="end-interview-btn" variant="danger" size="md" onClick={openConfirmEnd}>
          End Interview
        </Button>
      )}

      <AnimatePresence>
        {confirmOpen && (
          <>
            <MotionDiv
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeConfirmEnd}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
                zIndex: 50,
              }}
            />
            <MotionDiv
              key="modal"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 51,
                width: '90%',
                maxWidth: '400px',
              }}
            >
              <Card variant="elevated" padding="lg">
                <Typography variant="h3" style={{ marginBottom: '10px' }}>End Interview?</Typography>
                <Typography variant="body" style={{ marginBottom: '24px' }}>
                  Your answers will be saved and evaluated. This cannot be undone.
                </Typography>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <Button variant="ghost" size="md" onClick={closeConfirmEnd}>Cancel</Button>
                  <Button id="confirm-end-btn" variant="danger" size="md" onClick={handleConfirmEnd}>
                    End Interview
                  </Button>
                </div>
              </Card>
            </MotionDiv>
          </>
        )}
      </AnimatePresence>
    </div>
  );
});

export default InterviewControls;
