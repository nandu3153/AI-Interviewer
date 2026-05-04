// Button — pure, memoized, variant-driven atomic component.
// Inline styles only — no Tailwind dependency.

import React from 'react';
import { motion } from 'framer-motion';
import { BORDER_RADIUS } from '../../constants/theme.js';

const MotionButton = motion.button;

const VARIANT_STYLES = {
  primary: {
    background: 'linear-gradient(135deg, #7353F6, #00CCFF)',
    color: '#FFFFFF',
    border: 'none',
    boxShadow: '0 4px 16px rgba(115,83,246,0.4)',
  },
  secondary: {
    background: '#EBE4FF',
    color: '#7353F6',
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: '#9CA3AF',
    border: 'none',
  },
  danger: {
    background: '#F43F5E',
    color: '#FFFFFF',
    border: 'none',
    boxShadow: '0 4px 12px rgba(244,63,94,0.35)',
  },
  outline: {
    background: 'transparent',
    color: '#A88BFF',
    border: '1.5px solid #7353F6',
  },
};

const SIZE_STYLES = {
  sm: { fontSize: '12px', padding: '6px 12px', gap: '6px' },
  md: { fontSize: '14px', padding: '8px 16px', gap: '8px' },
  lg: { fontSize: '16px', padding: '12px 24px', gap: '10px' },
};

/**
 * @param {{
 *   variant?: 'primary'|'secondary'|'ghost'|'danger'|'outline',
 *   size?: 'sm'|'md'|'lg',
 *   loading?: boolean,
 *   disabled?: boolean,
 *   fullWidth?: boolean,
 *   children: React.ReactNode,
 *   onClick?: () => void,
 *   type?: 'button'|'submit'|'reset',
 *   style?: React.CSSProperties,
 *   id?: string,
 * }} props
 */
const Button = React.memo(function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  children,
  onClick,
  type = 'button',
  style: extraStyle,
  id,
}) {
  const isDisabled = disabled || loading;
  const variantStyle = VARIANT_STYLES[variant] ?? VARIANT_STYLES.primary;
  const sizeStyle = SIZE_STYLES[size] ?? SIZE_STYLES.md;

  return (
    <MotionButton
      id={id}
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.96 }}
      whileHover={isDisabled ? undefined : { scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'inherit',
        fontWeight: 600,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.42 : 1,
        borderRadius: BORDER_RADIUS.lg,
        width: fullWidth ? '100%' : undefined,
        transition: 'box-shadow 0.2s',
        outline: 'none',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...variantStyle,
        ...sizeStyle,
        ...extraStyle,
      }}
    >
      {loading ? (
        <>
          <Spinner />
          <span>Loading…</span>
        </>
      ) : (
        children
      )}
    </MotionButton>
  );
});

function Spinner() {
  return (
    <svg
      style={{ animation: 'spin 1s linear infinite' }}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}

export default Button;
