// InterviewSession — main feature orchestrator.
// Composes all module components, boots WS via useInterview hook,
// handles voice/text mode switching, shows completion screen.

import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterview } from '../../hooks/useInterview.js';
import { useAudioPlayer } from '../../hooks/useAudioPlayer.js';
import useInterviewStore, {
  selectStatus,
  selectMode,
  selectProgress,
  selectReportId,
} from '../../stores/interviewStore.js';
import { INTERVIEW_STATUS, INTERVIEW_MODE } from '../../constants/events.js';

import QuestionDisplay from '../../components/modules/QuestionDisplay.jsx';
import AnswerInput from '../../components/modules/AnswerInput.jsx';
import MicControl from '../../components/modules/MicControl.jsx';
import InterviewControls from '../../components/modules/InterviewControls.jsx';
import TranscriptFeed from '../../components/modules/TranscriptFeed.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import Typography from '../../components/ui/Typography.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';

const MotionDiv = motion.div;

const CANDIDATE_ID = import.meta.env.VITE_CANDIDATE_ID ?? 'demo_candidate';
const JOB_ID = import.meta.env.VITE_JOB_ID ?? 'demo_job';

function CompletionScreen({ reportId, onReset }) {
  const MotionSpan = motion.span;
  return (
    <MotionDiv
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      style={{ textAlign: 'center', padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}
    >
      <MotionSpan
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ fontSize: '56px' }}
      >
        🎉
      </MotionSpan>
      <Typography variant="h2" gradient>Interview Complete!</Typography>
      <Typography variant="body" style={{ maxWidth: '380px', textAlign: 'center' }}>
        Your responses have been recorded and are being evaluated. Your report ID is:
      </Typography>
      <Typography variant="code" as="code">{reportId ?? 'N/A'}</Typography>
      <Button id="restart-interview-btn" variant="secondary" size="md" onClick={onReset}>
        Start New Interview
      </Button>
    </MotionDiv>
  );
}

export default function InterviewSession() {
  const { startInterview, submitTextAnswer, endInterview } = useInterview({
    candidateId: CANDIDATE_ID,
    jobId: JOB_ID,
  });
  useAudioPlayer();

  const status = useInterviewStore(selectStatus);
  const mode = useInterviewStore(selectMode);
  const progress = useInterviewStore(selectProgress);
  const reportId = useInterviewStore(selectReportId);

  const isComplete = status === INTERVIEW_STATUS.COMPLETE;
  const isIdle = status === INTERVIEW_STATUS.IDLE;
  const isActive = status === INTERVIEW_STATUS.ACTIVE;
  const isVoiceMode = mode === INTERVIEW_MODE.VOICE;

  const handleStart = useCallback((selectedMode) => startInterview(selectedMode), [startInterview]);
  const handleEnd = useCallback(() => endInterview(), [endInterview]);
  const handleReset = useCallback(() => endInterview(), [endInterview]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0E0F14 0%, #16171d 50%, #1a1b24 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '0 16px 48px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      <header
        style={{
          width: '100%',
          maxWidth: '760px',
          padding: '24px 0 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #7353F6, #00CCFF)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <Typography variant="h3" gradient>HireMinds AI</Typography>
        </div>
        <Typography variant="caption">Real-Time Interview Engine</Typography>
      </header>

      <main
        style={{
          width: '100%',
          maxWidth: '760px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          flex: 1,
        }}
      >
        <AnimatePresence mode="wait">
          {isComplete ? (
            <MotionDiv key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card variant="glass" padding="none">
                <CompletionScreen reportId={reportId} onReset={handleReset} />
              </Card>
            </MotionDiv>
          ) : (
            <MotionDiv
              key="session"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
              <InterviewControls onStart={handleStart} onEnd={handleEnd} />

              <AnimatePresence>
                {isActive && progress.total > 0 && (
                  <MotionDiv
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <ProgressBar current={progress.current} total={progress.total} />
                  </MotionDiv>
                )}
              </AnimatePresence>

              {(isActive || isIdle) && <QuestionDisplay />}

              <AnimatePresence>
                {isActive && (
                  <MotionDiv
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
                  >
                    {isVoiceMode ? (
                      <Card variant="glass" padding="lg" style={{ display: 'flex', justifyContent: 'center' }}>
                        <MicControl />
                      </Card>
                    ) : (
                      <AnswerInput onSubmit={submitTextAnswer} />
                    )}
                  </MotionDiv>
                )}
              </AnimatePresence>

              <TranscriptFeed />
            </MotionDiv>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
