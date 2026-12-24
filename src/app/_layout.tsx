import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DATABASE_NAME, prepareDatabase } from '@/db/client';
import { useTheme } from '@/hooks/use-theme';

// Shows a retry screen if the database cannot be opened or migrated.
export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      border: colors.border,
      card: colors.card,
      primary: colors.primary,
      text: colors.text,
    },
  };

  return (
    <SafeAreaProvider>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Back' }} />
            <Stack.Screen name="subjects/index" options={{ title: 'Subjects' }} />
            <Stack.Screen
              name="subjects/new"
              options={{ presentation: 'modal', title: 'New subject' }}
            />
            <Stack.Screen name="subjects/[id]/index" options={{ title: '' }} />
            <Stack.Screen
              name="subjects/[id]/edit"
              options={{ presentation: 'modal', title: 'Edit subject' }}
            />
          </Stack>
        </SQLiteProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
