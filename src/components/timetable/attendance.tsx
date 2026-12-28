import { Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTheme } from '@/hooks/use-theme';
import { dayToDate, formatShortDate } from '@/utils/date';

interface AttendanceProps {
  /** "YYYY-MM-DD" */
  day: string;
  isMissed: boolean;
  hasSubject: boolean;
  onMissed: () => void;
  onAttended: () => void;
}

/** Marks the latest class as missed, or takes that back. */
export function Attendance({ day, isMissed, hasSubject, onMissed, onAttended }: AttendanceProps) {
  const { colors, typography } = useTheme();
  const date = formatShortDate(dayToDate(day));
  const offer = hasSubject
    ? 'A catch-up task will be added, due before the next class.'
    : 'It has no subject, so no catch-up task will be added.';

  return (
    <Card title={isMissed ? `You missed ${date}` : `Missed ${date}?`}>
      {!isMissed && (
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>{offer}</Text>
      )}
      <Button
        label={isMissed ? 'I was there' : 'I missed it'}
        variant="secondary"
        onPress={isMissed ? onAttended : onMissed}
      />
    </Card>
  );
}
