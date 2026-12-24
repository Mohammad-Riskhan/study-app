export interface ThemeColors {
  primary: string;
  primaryLight: string;
  onPrimary: string;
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
  successText: string;
  warning: string;
  warningLight: string;
  warningText: string;
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
}

export const Colors: { light: ThemeColors; dark: ThemeColors } = {
  light: {
    primary: '#2563EB',
    primaryLight: '#EFF6FF',
    onPrimary: '#FFFFFF',
    background: '#F8FAFC',
    backgroundElement: '#F1F5F9',
    backgroundSelected: '#E2E8F0',
    card: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    divider: '#F1F5F9',
    overdue: '#DC2626',
    overdueLight: '#FEE2E2',
    success: '#10B981',
    successLight: '#D1FAE5',
    successText: '#065F46',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    warningText: '#92400E',
    tabBarBackground: '#FFFFFF',
    tabBarActive: '#2563EB',
    tabBarInactive: '#64748B',
  },
  dark: {
    primary: '#60A5FA',
    primaryLight: '#172554',
    onPrimary: '#0F172A',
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
    successText: '#34D399',
    warning: '#FBBF24',
    warningLight: '#78350F',
    warningText: '#FBBF24',
    tabBarBackground: '#1E293B',
    tabBarActive: '#60A5FA',
    tabBarInactive: '#94A3B8',
  },
};

export type ThemeColor = keyof ThemeColors;

export const Spacing = {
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
