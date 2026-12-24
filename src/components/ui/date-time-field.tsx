import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { combineDateAndTime, formatShortDate, formatTime } from '@/utils/date';

import { Button } from './button';

interface DateTimeFieldProps {
  value: Date;
  onChange: (value: Date) => void;
}

/** Android opens a dialog for each part; iOS shows its own compact pickers. */
export function DateTimeField({ value, onChange }: DateTimeFieldProps) {
  const { colors, isDark, spacing } = useTheme();
  const changeDay = (day: Date) => onChange(combineDateAndTime(day, value));
  const changeTime = (time: Date) => onChange(combineDateAndTime(value, time));

  if (Platform.OS === 'ios') {
    const shared = {
      accentColor: colors.primary,
      display: 'compact',
      themeVariant: isDark ? 'dark' : 'light',
      value,
    } as const;
    return (
      <View style={[styles.row, { gap: spacing.sm }]}>
        <DateTimePicker
          {...shared}
          accessibilityLabel="Due date"
          mode="date"
          onValueChange={(_, day) => changeDay(day)}
        />
        <DateTimePicker
          {...shared}
          accessibilityLabel="Due time"
          mode="time"
          onValueChange={(_, time) => changeTime(time)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      <View style={styles.part}>
        <Button
          label={formatShortDate(value)}
          variant="secondary"
          onPress={() =>
            DateTimePickerAndroid.open({
              mode: 'date',
              onValueChange: (_, day) => changeDay(day),
              value,
            })
          }
        />
      </View>
      <View style={styles.part}>
        <Button
          label={formatTime(value)}
          variant="secondary"
          onPress={() =>
            DateTimePickerAndroid.open({
              mode: 'time',
              onValueChange: (_, time) => changeTime(time),
              value,
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  part: {
    flex: 1,
  },
});
