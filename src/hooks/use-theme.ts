import { useColorScheme } from 'react-native';
import { Colors, Spacing, Radius, Typography, ThemeColors } from '@/constants/theme';

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors: ThemeColors = isDark ? Colors.dark : Colors.light;

  return {
    colors,
    isDark,
    spacing: Spacing,
    radius: Radius,
    typography: Typography,
  };
}
