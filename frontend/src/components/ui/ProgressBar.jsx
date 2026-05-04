// ProgressBar — animated progress indicator showing Q{current} of {total}.
// Inline styles only — no Tailwind dependency.

import React from 'react';
import { motion } from 'framer-motion';
import Typography from './Typography.jsx';

const MotionDiv = motion.div;

/**
 * @param {{ current: number, total: number }} props
 */
const ProgressBar = React.memo(function ProgressBar({ current = 0, total = 0 }) {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={current}
      aria-valuemax={total}
      style={{ width: '100%' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}
      >
        <Typography variant="label">Progress</Typography>
        <Typography variant="caption">
          {current > 0 ? `Q${current} of ${total}` : `${total} questions`}
        </Typography>
      </div>
      <div
        style={{
          width: '100%',
          overflow: 'hidden',
          height: '6px',
          borderRadius: '9999px',
          background: 'rgba(255,255,255,0.08)',
        }}
      >
        <MotionDiv
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          style={{
            height: '100%',
            borderRadius: '9999px',
            background: 'linear-gradient(90deg, #7353F6, #00CCFF)',
            boxShadow: '0 0 10px rgba(115,83,246,0.5)',
          }}
        />
      </div>
    </div>
  );
});

export default ProgressBar;
