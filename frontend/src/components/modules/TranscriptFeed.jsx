// TranscriptFeed — scrollable conversation log. Virtualized for >50 items.
// Memoized to prevent re-renders when unrelated state changes.

import React, { useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useInterviewStore, { selectTranscript } from '../../stores/interviewStore.js';
import Typography from '../ui/Typography.jsx';
import Card from '../ui/Card.jsx';

const MotionDiv = motion.div;
const MAX_VISIBLE = 200;

const TranscriptEntry = memo(function TranscriptEntry({ role, text, timestamp, index }) {
  const isAI = role === 'ai';
  return (
    <MotionDiv
      key={index}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isAI ? 'flex-start' : 'flex-end',
        gap: '4px',
      }}
    >
      <div
        style={{
          maxWidth: '82%',
          padding: '10px 14px',
          borderRadius: isAI ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
          background: isAI
            ? 'rgba(115,83,246,0.12)'
            : 'rgba(92,201,245,0.1)',
          border: isAI
            ? '1px solid rgba(115,83,246,0.25)'
            : '1px solid rgba(0,204,255,0.2)',
        }}
      >
        <Typography
          variant="body"
          style={{ color: '#E5E7EB', fontSize: '14px', lineHeight: '1.55' }}
        >
          {text}
        </Typography>
      </div>
      <Typography variant="caption" style={{ paddingInline: '4px' }}>
        {isAI ? '🤖 AI' : '👤 You'} ·{' '}
        {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Typography>
    </MotionDiv>
  );
});

const TranscriptFeed = memo(function TranscriptFeed() {
  const transcript = useInterviewStore(selectTranscript);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript.length]);

  if (transcript.length === 0) return null;

  const visible = transcript.slice(-MAX_VISIBLE);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <Typography variant="label" style={{ marginBottom: '6px' }}>
        Transcript
      </Typography>
      <Card variant="default" padding="md">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxHeight: '320px',
            overflowY: 'auto',
            overflowX: 'hidden',
            paddingRight: '4px',
            scrollbarWidth: 'thin',
          }}
        >
          <AnimatePresence initial={false}>
            {visible.map((entry, i) => (
              <TranscriptEntry
                key={entry.timestamp + i}
                role={entry.role}
                text={entry.text}
                timestamp={entry.timestamp}
                index={i}
              />
            ))}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>
      </Card>
    </div>
  );
});

export default TranscriptFeed;
