// QuestionDisplay — streaming AI text with reveal animation.
// Reads from interviewStore; pure display, no API calls.

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useInterviewStore, {
  selectCurrentQuestion,
  selectStreamingText,
} from '../../stores/interviewStore.js';
import useUIStore, { selectAiThinking } from '../../stores/uiStore.js';
import Card from '../ui/Card.jsx';
import Typography from '../ui/Typography.jsx';

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const ThinkingDots = React.memo(function ThinkingDots() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} aria-label="AI is thinking">
      {[0, 1, 2].map((i) => (
        <MotionSpan
          key={i}
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
          style={{
            display: 'block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7353F6, #00CCFF)',
          }}
        />
      ))}
    </div>
  );
});

const QuestionDisplay = React.memo(function QuestionDisplay() {
  const question = useInterviewStore(selectCurrentQuestion);
  const streamingText = useInterviewStore(selectStreamingText);
  const aiThinking = useUIStore(selectAiThinking);

  const displayText = question?.text ?? streamingText;
  const isStreaming = !!streamingText && !question?.text;

  return (
    <Card variant="glass" padding="lg">
      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7353F6, #00CCFF)',
            flexShrink: 0,
          }}
        />
        <Typography variant="label">AI Interviewer</Typography>
      </div>

      <AnimatePresence mode="wait">
        {aiThinking && !displayText ? (
          <motion.div
            key="thinking"
            layout
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <ThinkingDots />
          </motion.div>
        ) : displayText ? (
          <MotionDiv
            key="text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Typography
              variant="h3"
              style={{ lineHeight: 1.5, color: '#F3F4F6', fontWeight: 500 }}
            >
              {displayText}
              {isStreaming && (
                <MotionSpan
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  style={{
                    display: 'inline-block',
                    width: '2px',
                    height: '1.1em',
                    background: '#7353F6',
                    marginLeft: '2px',
                    verticalAlign: 'text-bottom',
                    borderRadius: '1px',
                  }}
                />
              )}
            </Typography>
          </MotionDiv>
        ) : (
          <MotionDiv
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Typography variant="body" style={{ color: '#6B7280', fontStyle: 'italic' }}>
              Your interview question will appear here…
            </Typography>
          </MotionDiv>
        )}
      </AnimatePresence>
    </Card>
  );
});

export default QuestionDisplay;
