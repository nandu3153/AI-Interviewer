// Typography — centralized text rendering using Agentica 2.0 official fonts.
// Headings: Bebas Neue | Body: Montserrat
// No raw h1/h2/p in pages — always use this component.

import React from 'react';
import { FONT_SIZES, FONT_FAMILY, COLORS } from '../../constants/theme.js';

const TAG_MAP = {
  h1:      'h1',
  h2:      'h2',
  h3:      'h3',
  body:    'p',
  caption: 'span',
  label:   'span',
  code:    'code',
};

// Bebas Neue for headings, Montserrat for body/label/caption
const STYLE_MAP = {
  h1: {
    fontFamily: FONT_FAMILY.heading,
    fontSize: FONT_SIZES['3xl'],
    fontWeight: 400,             // Bebas Neue has only weight 400
    color: COLORS.textHeading,
    letterSpacing: '0.04em',
    lineHeight: '1.05',
  },
  h2: {
    fontFamily: FONT_FAMILY.heading,
    fontSize: FONT_SIZES['2xl'],
    fontWeight: 400,
    color: COLORS.textHeading,
    letterSpacing: '0.03em',
    lineHeight: '1.1',
  },
  h3: {
    fontFamily: FONT_FAMILY.heading,
    fontSize: FONT_SIZES.xl,
    fontWeight: 400,
    color: COLORS.textHeading,
    letterSpacing: '0.03em',
    lineHeight: '1.15',
  },
  body: {
    fontFamily: FONT_FAMILY.body,
    fontSize: FONT_SIZES.base,
    fontWeight: 400,
    color: COLORS.textSecondary,
    lineHeight: '1.65',
  },
  caption: {
    fontFamily: FONT_FAMILY.body,
    fontSize: FONT_SIZES.sm,
    fontWeight: 400,
    color: COLORS.textMuted,
    lineHeight: '1.4',
  },
  label: {
    fontFamily: FONT_FAMILY.body,
    fontSize: FONT_SIZES.xs,
    fontWeight: 600,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  code: {
    fontFamily: 'ui-monospace, Consolas, monospace',
    fontSize: FONT_SIZES.sm,
    fontWeight: 400,
    color: COLORS.lavender,
    backgroundColor: 'rgba(115,83,246,0.1)',
    padding: '2px 8px',
    borderRadius: '4px',
  },
};

/**
 * @param {{
 *   variant?: 'h1'|'h2'|'h3'|'body'|'caption'|'label'|'code',
 *   children: React.ReactNode,
 *   as?: string,
 *   style?: React.CSSProperties,
 *   gradient?: boolean,
 * }} props
 */
const Typography = React.memo(function Typography({
  variant = 'body',
  children,
  as,
  style = {},
  gradient = false,
}) {
  const Tag = as ?? TAG_MAP[variant] ?? 'p';
  const baseStyle = STYLE_MAP[variant] ?? STYLE_MAP.body;

  const gradientStyle = gradient
    ? {
        background: 'linear-gradient(135deg, #7353F6, #00CCFF)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }
    : {};

  return (
    <Tag style={{ margin: 0, ...baseStyle, ...gradientStyle, ...style }}>
      {children}
    </Tag>
  );
});

export default Typography;
