// Design tokens — Agentica 2.0 Official Style Guide
// Primary: Bebas Neue (headings) | Body: Montserrat
// Never use raw values outside this file.

// ─── Primary Color Palette ────────────────────────────────────────────────────
export const COLORS = {
  // Primary
  purple:         '#7353F6',   // RGB 115, 83, 246
  graphiteBlack:  '#2C2C2C',   // RGB 44, 44, 44
  white:          '#FFFFFF',   // RGB 255, 255, 255

  // Aliases (kept for backward compat)
  primary:        '#7353F6',

  // Secondary
  lavender:       '#A88BFF',   // RGB 168, 139, 255
  palePurple:     '#EBE4FF',   // RGB 235, 228, 255
  skyBlue:        '#5CC9F5',   // RGB 92, 201, 245
  neutralDarkGray:'#231F20',   // RGB 35, 31, 32  (text only per style guide)
  lightGray:      '#EBEBEB',   // RGB 235, 235, 235

  // Semantic
  success:        '#22D3A0',
  warning:        '#F59E0B',
  error:          '#F43F5E',
  info:           '#5CC9F5',

  // Dark-mode surfaces (our app is dark mode)
  surface0:       '#0E0F14',
  surface1:       '#16171d',
  surface2:       '#1f2028',
  surface3:       '#2a2c37',

  // Text (dark mode)
  textPrimary:    '#F3F4F6',
  textSecondary:  '#9CA3AF',
  textMuted:      '#6B7280',
  textHeading:    '#FFFFFF',

  // Deprecated aliases (remove after migration)
  black:          '#2C2C2C',
  darkGray:       '#231F20',
};

// ─── Gradient ─────────────────────────────────────────────────────────────────
// Official gradient: Purple → Deep Sky Blue (#00CCFF)
export const GRADIENT = {
  primary:  'linear-gradient(135deg, #7353F6, #00CCFF)',
  glow:     'linear-gradient(135deg, rgba(115,83,246,0.3), rgba(0,204,255,0.3))',
  surface:  'linear-gradient(180deg, #1f2028 0%, #16171d 100%)',
};

// ─── Typography ───────────────────────────────────────────────────────────────
// Headings: Bebas Neue | Body: Montserrat
export const FONT_FAMILY = {
  heading: "'Bebas Neue', 'Impact', sans-serif",
  body:    "'Montserrat', 'Inter', system-ui, sans-serif",
};

export const FONT_SIZES = {
  xs:   '12px',
  sm:   '14px',
  base: '16px',
  md:   '18px',
  lg:   '20px',
  xl:   '24px',
  '2xl':'32px',
  '3xl':'48px',
};

export const FONT_WEIGHT = {
  regular:  400,
  medium:   500,
  semibold: 600,
  bold:     700,
};

// ─── Spacing ──────────────────────────────────────────────────────────────────
export const SPACING = {
  xs:   '4px',
  sm:   '8px',
  md:   '16px',
  lg:   '24px',
  xl:   '32px',
  '2xl':'48px',
  '3xl':'64px',
};

// ─── Border Radius ────────────────────────────────────────────────────────────
export const BORDER_RADIUS = {
  sm:   '6px',
  md:   '10px',
  lg:   '16px',
  xl:   '24px',
  full: '9999px',
};

// ─── Shadows ──────────────────────────────────────────────────────────────────
export const SHADOWS = {
  sm:      '0 2px 8px rgba(0,0,0,0.3)',
  md:      '0 4px 16px rgba(0,0,0,0.4)',
  lg:      '0 8px 32px rgba(0,0,0,0.5)',
  glow:    '0 0 24px rgba(115,83,246,0.45)',
  glowBlue:'0 0 24px rgba(0,204,255,0.3)',
};

// ─── Status Colors ────────────────────────────────────────────────────────────
export const STATUS_COLORS = {
  connected:    '#22D3A0',
  connecting:   '#F59E0B',
  disconnected: '#F43F5E',
  thinking:     '#A88BFF',
  speaking:     '#5CC9F5',
  listening:    '#7353F6',
  idle:         '#6B7280',
  reconnecting: '#F59E0B',
};
