import { Alert, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTheme } from '@/hooks/use-theme';
import { describeBackup } from '@/services/backup';
import type { Backup } from '@/types';
import { formatShortDate } from '@/utils/date';

interface DataSettingsProps {
  status: { kind: 'done' | 'error'; message: string } | null;
  isBusy: boolean;
  onExport: () => void;
  /** Resolves to a checked backup, or nothing if there is none to restore. */
  onChoose: () => Promise<Backup | null | undefined>;
  onRestore: (backup: Backup) => void;
  onDeleteAll: () => void;
}

export function DataSettings({
  status,
  isBusy,
  onExport,
  onChoose,
  onRestore,
  onDeleteAll,
}: DataSettingsProps) {
  const { colors, typography } = useTheme();
  const caption = { color: colors.textSecondary, fontSize: typography.sm };

  const chooseAndConfirm = async () => {
    const backup = await onChoose();
    if (!backup) return;
    const made = formatShortDate(new Date(backup.exportedAt));
    Alert.alert(
      'Replace everything?',
      `This backup was made on ${made} and has ${describeBackup(backup)}. It replaces everything in the app now, and that cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Replace', style: 'destructive', onPress: () => onRestore(backup) },
      ]
    );
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete all data?',
      'This deletes every subject, task, exam, class, focus session and paper. Your settings stay. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete everything', style: 'destructive', onPress: onDeleteAll },
      ]
    );

  return (
    <Card title="Your data">
      <Text style={caption}>
        Everything is saved on this phone only, so make a backup now and then. A backup is a plain
        file: anyone who has it can read it.
      </Text>
      {status && (
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole={status.kind === 'error' ? 'alert' : undefined}
          style={{
            color: status.kind === 'error' ? colors.overdue : colors.text,
            fontSize: typography.sm,
          }}
        >
          {status.message}
        </Text>
      )}
      <Button disabled={isBusy} label="Export a backup" variant="secondary" onPress={onExport} />
      <Button
        disabled={isBusy}
        label="Restore a backup"
        variant="secondary"
        onPress={() => void chooseAndConfirm()}
      />
      <Button
        disabled={isBusy}
        label="Delete all data"
        variant="danger"
        onPress={confirmDelete}
      />
    </Card>
  );
}
