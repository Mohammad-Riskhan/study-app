import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import {
  clockToDate,
  combineDateAndTime,
  dateToClock,
  formatShortDate,
  formatTime,
} from '@/utils/date';

import { Button } from './button';

interface PickerProps {
  label: string;
  mode: 'date' | 'time';
  value: Date;
  onChange: (value: Date) => void;
}

/** Android opens a dialog from a button; iOS shows its own compact picker. */
function Picker({ label, mode, value, onChange }: PickerProps) {
  const { colors, isDark } = useTheme();

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        accentColor={colors.primary}
        accessibilityLabel={label}
        display="compact"
        mode={mode}
        onValueChange={(_, date) => onChange(date)}
        themeVariant={isDark ? 'dark' : 'light'}
        value={value}
      />
    );
  }

  const text = mode === 'date' ? formatShortDate(value) : formatTime(value);
  return (
    <Button
      accessibilityLabel={`${label}, ${text}`}
      label={text}
      variant="secondary"
      onPress={() =>
        DateTimePickerAndroid.open({ mode, onValueChange: (_, date) => onChange(date), value })
      }
    />
  );
}

interface DateTimeFieldProps {
  /** Says what the date is for, for example "Due". */
  label: string;
  value: Date;
  onChange: (value: Date) => void;
}

export function DateTimeField({ label, value, onChange }: DateTimeFieldProps) {
  return (
    <View style={styles.row}>
      <Picker
        label={`${label} date`}
        mode="date"
        value={value}
        onChange={(day) => onChange(combineDateAndTime(day, value))}
      />
      <Picker
        label={`${label} time`}
        mode="time"
        value={value}
        onChange={(time) => onChange(combineDateAndTime(value, time))}
      />
    </View>
  );
}

/** A date without a time. The value keeps the time it came with. */
export function DateField({ label, value, onChange }: DateTimeFieldProps) {
  return (
    <View style={styles.row}>
      <Picker
        label={label}
        mode="date"
        value={value}
        onChange={(day) => onChange(combineDateAndTime(day, value))}
      />
    </View>
  );
}

interface TimeFieldProps {
  label: string;
  /** "HH:mm" */
  value: string;
  onChange: (value: string) => void;
}

export function TimeField({ label, value, onChange }: TimeFieldProps) {
  return (
    <View style={styles.row}>
      <Picker
        label={label}
        mode="time"
        value={clockToDate(value)}
        onChange={(time) => onChange(dateToClock(time))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
