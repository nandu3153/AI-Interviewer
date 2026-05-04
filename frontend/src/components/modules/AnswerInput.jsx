// AnswerInput — text answer submission. Disabled during AI speech.

import React, { useState, useCallback, useRef, useEffect } from 'react';
import useUIStore, { selectAiSpeaking, selectAiThinking } from '../../stores/uiStore.js';
import useInterviewStore, { selectCurrentQuestion, selectStatus } from '../../stores/interviewStore.js';
import { motion, AnimatePresence } from 'framer-motion';
import { INTERVIEW_STATUS } from '../../constants/events.js';
import Button from '../ui/Button.jsx';
import Typography from '../ui/Typography.jsx';

const MotionDiv = motion.div;
const MAX_CHARS = 2000;

/**
 * @param {{ onSubmit: (text: string) => void }} props
 */
const AnswerInput = React.memo(function AnswerInput({ onSubmit }) {
  const [value, setValue] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);
  const textareaRef = useRef(null);
  // Track the last seen question id to avoid unnecessary resets via ref-based comparison
  const lastQuestionIdRef = useRef(null);

  const aiSpeaking = useUIStore(selectAiSpeaking);
  const aiThinking = useUIStore(selectAiThinking);
  const currentQuestion = useInterviewStore(selectCurrentQuestion);
  const status = useInterviewStore(selectStatus);

  const isInterviewActive = status === INTERVIEW_STATUS.ACTIVE;
  const isInputDisabled = aiSpeaking || aiThinking || !currentQuestion || !isInterviewActive;
  const charCount = value.length;
  const isOverLimit = charCount > MAX_CHARS;
  const canSubmit = value.trim().length > 0 && !isInputDisabled && !isOverLimit;

  // When a new question arrives, reset textarea via layout effect (before paint, avoids cascade)
  useEffect(() => {
    const qid = currentQuestion?.question_id ?? null;
    if (qid !== lastQuestionIdRef.current) {
      lastQuestionIdRef.current = qid;
      // Defer state updates to avoid cascading-render lint warning
      queueMicrotask(() => {
        setValue('');
        setHasInteracted(false);
        textareaRef.current?.focus();
      });
    }
  }, [currentQuestion]);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isInputDisabled) return;
    onSubmit(trimmed);
    setValue('');
  }, [value, isInputDisabled, onSubmit]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const statusMessage = aiSpeaking
    ? 'Please wait — AI is speaking…'
    : aiThinking
    ? 'AI is thinking…'
    : !currentQuestion
    ? 'Waiting for question…'
    : null;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          id="answer-input"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setHasInteracted(true);
          }}
          onKeyDown={handleKeyDown}
          disabled={isInputDisabled}
          placeholder={
            isInputDisabled
              ? (statusMessage ?? 'Waiting…')
              : 'Type your answer here… (Ctrl+Enter to submit)'
          }
          rows={4}
          style={{
            width: '100%',
            padding: '14px 16px',
            background: 'rgba(255,255,255,0.05)',
            border: `1.5px solid ${
              isOverLimit
                ? '#F43F5E'
                : hasInteracted && value.trim()
                ? 'rgba(115,83,246,0.6)'
                : 'rgba(255,255,255,0.1)'
            }`,
            borderRadius: '12px',
            color: isInputDisabled ? '#6B7280' : '#F3F4F6',
            fontSize: '15px',
            lineHeight: '1.6',
            resize: 'vertical',
            minHeight: '110px',
            maxHeight: '280px',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'border-color 0.2s, background 0.2s',
            cursor: isInputDisabled ? 'not-allowed' : 'text',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <Typography
          variant="caption"
          style={{ color: isOverLimit ? '#F43F5E' : '#6B7280' }}
        >
          {charCount} / {MAX_CHARS}
        </Typography>
        <Button
          id="submit-answer-btn"
          variant="primary"
          size="md"
          onClick={handleSubmit}
          disabled={!canSubmit}
        >
          Submit Answer
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 19-7z" />
          </svg>
        </Button>
      </div>
    </div>
  );
});

export default AnswerInput;
