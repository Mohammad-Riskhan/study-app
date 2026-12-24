import { Platform } from 'react-native';

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  divider: string;
  overdue: string;
  overdueLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
}

export const Colors: { light: ThemeColors; dark: ThemeColors } = {
  light: {
    primary: '#2563EB',
    primaryLight: '#EFF6FF',
    background: '#F8FAFC',
    backgroundElement: '#F1F5F9',
    backgroundSelected: '#E2E8F0',
    card: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    divider: '#F1F5F9',
    overdue: '#EF4444',
    overdueLight: '#FEE2E2',
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    tabBarBackground: '#FFFFFF',
    tabBarActive: '#2563EB',
    tabBarInactive: '#94A3B8',
  },
  dark: {
    primary: '#60A5FA',
    primaryLight: '#1E3A8A',
    background: '#0F172A',
    backgroundElement: '#1E293B',
    backgroundSelected: '#334155',
    card: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#334155',
    divider: '#1E293B',
    overdue: '#F87171',
    overdueLight: '#450A0A',
    success: '#34D399',
    successLight: '#064E3B',
    warning: '#FBBF24',
    warningLight: '#78350F',
    tabBarBackground: '#1E293B',
    tabBarActive: '#60A5FA',
    tabBarInactive: '#64748B',
  },
};

export type ThemeColor = keyof ThemeColors;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
  // Modern token aliases
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export const Typography = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
