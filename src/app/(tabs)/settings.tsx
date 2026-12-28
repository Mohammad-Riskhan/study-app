import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DataSettings } from '@/components/data-settings';
import { ReminderSettings } from '@/components/reminder-settings';
import { Card } from '@/components/ui/card';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { LinkRow } from '@/components/ui/link-row';
import { LoadState } from '@/components/ui/load-state';
import { useDataActions } from '@/hooks/use-data-actions';
import { useSettings } from '@/hooks/use-settings';
import { useTheme } from '@/hooks/use-theme';
import type { ThemeChoice } from '@/types';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'Same as phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { colors, spacing, typography } = useTheme();
  const { settings, permission, error, reload, change, allowNotifications } = useSettings();
  const data = useDataActions();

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

        <LinkRow label="Subjects and units" onPress={() => router.push('/subjects')} />
        <LinkRow label="Weekly review" onPress={() => router.push('/review')} />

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

        <DataSettings
          isBusy={data.isBusy}
          status={data.status}
          onChoose={data.choose}
          onDeleteAll={() => void data.deleteAll()}
          onExport={() => void data.exportData()}
          onRestore={(backup) => void data.restore(backup)}
        />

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
});
