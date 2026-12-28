import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderSettings } from '@/components/reminder-settings';
import { Card } from '@/components/ui/card';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { LoadState } from '@/components/ui/load-state';
import { useSettings } from '@/hooks/use-settings';
import { useTheme } from '@/hooks/use-theme';
import type { ThemeChoice } from '@/types';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'Same as phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const { settings, permission, error, reload, change, allowNotifications } = useSettings();

  if (!settings || !permission) return <LoadState error={error} onRetry={reload} />;

  const caption = { color: colors.textSecondary, fontSize: typography.sm };

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        <Text
          accessibilityRole="header"
          style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}
        >
          Settings
        </Text>

        {error && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.overdue, fontSize: typography.sm }}
          >
            {error}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/subjects')}
          style={({ pressed }) => [
            styles.link,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              opacity: pressed ? 0.8 : 1,
              padding: spacing.md,
            },
          ]}
        >
          <Text style={[styles.linkText, { color: colors.text, fontSize: typography.base }]}>
            Subjects and units
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>

        <Card title="Appearance">
          <ChoiceChips
            label="Theme"
            options={THEMES}
            selected={settings.theme}
            onSelect={(theme) => void change('theme', theme)}
          />
        </Card>

        <ReminderSettings
          permission={permission}
          settings={settings}
          onAllow={() => void allowNotifications()}
          onChange={(key, value) => void change(key, value)}
        />

        <Card title="Your data">
          <Text style={caption}>
            Everything is saved on this phone only. No account or internet is needed.
          </Text>
        </Card>

        <Card title="About Study Planner">
          <Text style={caption}>
            Version 1.0.0. Helps A/L students decide what to do now, from their subjects, tasks,
            exams and timetable.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  title: {
    fontWeight: '800',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    minHeight: 48,
  },
  linkText: {
    fontWeight: '700',
  },
});
