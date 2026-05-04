// Card — base surface component with configurable variants.
// Inline styles only — no Tailwind dependency.

import React from 'react';
import { motion } from 'framer-motion';
import { BORDER_RADIUS } from '../../constants/theme.js';

const MotionDiv = motion.div;

const VARIANT_STYLES = {
  default: {
    background: '#1f2028',
    border: '1px solid #2a2c37',
  },
  interactive: {
    background: '#1f2028',
    border: '1px solid #2a2c37',
    cursor: 'pointer',
  },
  glass: {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.1)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  },
  elevated: {
    background: '#2a2c37',
    border: '1px solid #3a3c47',
    boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
  },
};

const PADDING_STYLES = {
  none: { padding: 0 },
  sm: { padding: '12px' },
  md: { padding: '20px' },
  lg: { padding: '28px' },
};

/**
 * @param {{
 *   variant?: 'default'|'interactive'|'glass'|'elevated',
 *   padding?: 'none'|'sm'|'md'|'lg',
 *   onClick?: () => void,
 *   children: React.ReactNode,
 *   style?: React.CSSProperties,
 *   id?: string,
 * }} props
 */
const Card = React.memo(function Card({
  variant = 'default',
  padding = 'md',
  onClick,
  children,
  style: extraStyle,
  id,
}) {
  const variantStyle = VARIANT_STYLES[variant] ?? VARIANT_STYLES.default;
  const paddingStyle = PADDING_STYLES[padding] ?? PADDING_STYLES.md;
  const isInteractive = variant === 'interactive' || !!onClick;

  return (
    <MotionDiv
      id={id}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      whileHover={isInteractive ? { y: -2, borderColor: 'rgba(115,83,246,0.5)' } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{
        borderRadius: BORDER_RADIUS.lg,
        transition: 'box-shadow 0.2s, border-color 0.2s',
        ...variantStyle,
        ...paddingStyle,
        ...extraStyle,
      }}
    >
      {children}
    </MotionDiv>
  );
});

export default Card;
