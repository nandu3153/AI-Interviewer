// WaveformVisualizer — animated SVG waveform bars driven by amplitude prop.
// Uses CSS transforms only (no filter:blur), safe for scroll/animation hot paths.

import React from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;
const BAR_COUNT = 20;

/**
 * @param {{
 *   amplitude: number,   // 0..1
 *   active?: boolean,    // whether to animate
 *   color?: string,
 *   height?: number,
 * }} props
 */
const WaveformVisualizer = React.memo(function WaveformVisualizer({
  amplitude = 0,
  active = false,
  color = '#7353F6',
  height = 40,
}) {
  const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
    const phase = (i / BAR_COUNT) * Math.PI * 2;
    const base = 0.15;
    const wave = active ? base + amplitude * Math.abs(Math.sin(phase + amplitude * 6)) : base;
    return Math.max(0.08, Math.min(1, wave));
  });

  return (
    <div
      role="presentation"
      aria-hidden="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '3px',
        height,
        width: '100%',
      }}
    >
      {bars.map((scale, i) => (
        <MotionDiv
          key={i}
          animate={{
            scaleY: active ? [scale, scale * 1.6, scale] : 0.08,
          }}
          transition={{
            duration: 0.4 + i * 0.02,
            repeat: active ? Infinity : 0,
            repeatType: 'mirror',
            ease: 'easeInOut',
            delay: i * 0.025,
          }}
          style={{
            width: '3px',
            height: '100%',
            borderRadius: '9999px',
            background: active
              ? `linear-gradient(to top, ${color}99, ${color})`
              : `${color}40`,
            transformOrigin: 'bottom',
            willChange: 'transform',
          }}
        />
      ))}
    </div>
  );
});

export default WaveformVisualizer;
