// StatusBadge — shows current connection / AI state with pulsing indicator.
// Inline styles only — no Tailwind dependency.

import React from 'react';
import { motion } from 'framer-motion';
import { STATUS_COLORS } from '../../constants/theme.js';

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const LABELS = {
  connected: 'Connected',
  connecting: 'Connecting…',
  reconnecting: 'Reconnecting…',
  disconnected: 'Disconnected',
  thinking: 'Thinking…',
  speaking: 'Speaking',
  listening: 'Listening',
  idle: 'Idle',
};

const PULSE_STATUSES = new Set(['connected', 'thinking', 'speaking', 'listening', 'connecting', 'reconnecting']);

/**
 * @param {{
 *   status: 'connected'|'connecting'|'reconnecting'|'disconnected'|'thinking'|'speaking'|'listening'|'idle',
 * }} props
 */
const StatusBadge = React.memo(function StatusBadge({ status = 'idle' }) {
  const color = STATUS_COLORS[status] ?? STATUS_COLORS.idle;
  const label = LABELS[status] ?? status;
  const shouldPulse = PULSE_STATUSES.has(status);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '4px 12px',
        borderRadius: '9999px',
        background: `${color}18`,
        border: `1px solid ${color}40`,
      }}
    >
      <span
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 8,
          height: 8,
          flexShrink: 0,
        }}
      >
        {shouldPulse && (
          <MotionSpan
            animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              backgroundColor: color,
            }}
          />
        )}
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: color,
            display: 'block',
            flexShrink: 0,
          }}
        />
      </span>
      <span style={{ fontSize: '12px', fontWeight: 500, color, lineHeight: 1 }}>
        {label}
      </span>
    </div>
  );
});

export default StatusBadge;
