import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TimeField } from '@/components/ui/date-time-field';
import { SwitchRow } from '@/components/ui/switch-row';
import { useTheme } from '@/hooks/use-theme';
import type { NotificationPermission, Settings } from '@/types';

const SWITCHES = [
  { key: 'taskReminders', label: 'Tasks', detail: '1 day and 2 hours before they are due' },
  { key: 'examReminders', label: 'Exams', detail: '7 days, 3 days and 1 day before' },
  { key: 'classReminders', label: 'Classes', detail: '15 minutes before they start' },
  { key: 'morningSummary', label: 'Morning summary', detail: 'What is on that day' },
] as const;

interface ReminderSettingsProps {
  settings: Settings;
  permission: NotificationPermission;
  onChange: <Key extends keyof Settings>(key: Key, value: Settings[Key]) => void;
  onAllow: () => void;
}

export function ReminderSettings({
  settings,
  permission,
  onChange,
  onAllow,
}: ReminderSettingsProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const isAnyOn = SWITCHES.some(({ key }) => settings[key]);

  return (
    <Card title="Reminders">
      {isAnyOn && permission !== 'granted' && (
        <View
          style={{
            backgroundColor: colors.warningLight,
            borderRadius: radius.sm,
            gap: spacing.sm,
            padding: spacing.md,
          }}
        >
          <Text style={{ color: colors.warningText, fontSize: typography.sm }}>
            {permission === 'blocked'
              ? 'Notifications are off for Study Planner, so you won’t get any reminders. You can turn them on in your phone’s settings.'
              : 'Reminders need your permission to show notifications.'}
          </Text>
          <Button
            label={permission === 'blocked' ? 'Open phone settings' : 'Allow notifications'}
            variant="secondary"
            onPress={onAllow}
          />
        </View>
      )}
      {SWITCHES.map(({ key, label, detail }) => (
        <SwitchRow
          key={key}
          detail={detail}
          isOn={settings[key]}
          label={label}
          onChange={(isOn) => onChange(key, isOn)}
        />
      ))}
      {settings.morningSummary && (
        <TimeField
          label="Morning summary time"
          value={settings.morningTime}
          onChange={(time) => onChange('morningTime', time)}
        />
      )}
    </Card>
  );
}
