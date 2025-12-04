import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';

export const COLORS = colors;

export const FONTS = {
  regular: 'System',
  bold: 'System',
  sizes: {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
};

export const SPACING = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 48,
};

export const BORDER_RADIUS = {
  full: 999,
  xl: 20,
  lg: 16,
};

export const SHADOWS = {
  md: { shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  glowAccent: { shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
};

export const GRADIENTS = {
  hero: [colors.gradientStart, colors.gradientMiddle, colors.gradientEnd],
  button: [colors.primary, colors.secondary],
};

export const COMMON_STYLES = globalStyles;

export default {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
  GRADIENTS,
  COMMON_STYLES,
};
