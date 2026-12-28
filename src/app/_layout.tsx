import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { UndoProvider } from '@/components/ui/undo-provider';
import { DATABASE_NAME } from '@/db/client';
import { useReminderSync } from '@/hooks/use-reminder-sync';
import { useReminderTaps } from '@/hooks/use-reminder-taps';
import { useTheme } from '@/hooks/use-theme';
import { startApp } from '@/use-cases/start-app';

// Shows a retry screen if the database cannot be opened or migrated.
export { ErrorBoundary } from 'expo-router';

/** Needs the database, so it sits inside the provider. After the stack, so taps can navigate. */
function Reminders() {
  useReminderSync();
  useReminderTaps();
  return null;
}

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
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={startApp}>
          <UndoProvider>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Back' }} />
              <Stack.Screen
                name="task/new"
                options={{ presentation: 'modal', title: 'New task' }}
              />
              <Stack.Screen
                name="task/[id]"
                options={{ presentation: 'modal', title: 'Edit task' }}
              />
              <Stack.Screen
                name="exam/new"
                options={{ presentation: 'modal', title: 'New exam' }}
              />
              <Stack.Screen name="exam/[id]/index" options={{ title: '' }} />
              <Stack.Screen
                name="exam/[id]/edit"
                options={{ presentation: 'modal', title: 'Edit exam' }}
              />
              <Stack.Screen
                name="slot/new"
                options={{ presentation: 'modal', title: 'New class or study time' }}
              />
              <Stack.Screen
                name="slot/[id]"
                options={{ presentation: 'modal', title: 'Edit timetable' }}
              />
              <Stack.Screen
                name="paper/new"
                options={{ presentation: 'modal', title: 'Log a paper' }}
              />
              <Stack.Screen
                name="paper/[id]"
                options={{ presentation: 'modal', title: 'Edit paper' }}
              />
              <Stack.Screen name="review" options={{ title: 'Weekly review' }} />
              <Stack.Screen name="focus" options={{ title: 'Focus' }} />
              <Stack.Screen name="subjects/index" options={{ title: 'Subjects' }} />
              <Stack.Screen
                name="subjects/new"
                options={{ presentation: 'modal', title: 'New subject' }}
              />
              <Stack.Screen name="subjects/[id]/index" options={{ title: '' }} />
              <Stack.Screen name="subjects/[id]/papers" options={{ title: 'Papers' }} />
              <Stack.Screen
                name="subjects/[id]/edit"
                options={{ presentation: 'modal', title: 'Edit subject' }}
              />
            </Stack>
            <Reminders />
          </UndoProvider>
        </SQLiteProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
