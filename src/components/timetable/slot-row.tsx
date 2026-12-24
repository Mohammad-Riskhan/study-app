import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { slotName } from '@/services/timetable';
import type { SlotWithSubject } from '@/types';
import { formatClock } from '@/utils/date';

interface SlotRowProps {
  slot: SlotWithSubject;
  onPress: () => void;
}

export function SlotRow({ slot, onPress }: SlotRowProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: slot.subjectColor ?? colors.border }]} />
      <View style={[styles.content, { padding: spacing.md }]}>
        <Text style={[styles.time, { color: colors.primary, fontSize: typography.sm }]}>
          {formatClock(slot.startTime)} – {formatClock(slot.endTime)}
        </Text>
        <Text style={[styles.name, { color: colors.text, fontSize: typography.base }]}>
          {slotName(slot)}
        </Text>
        {slot.location !== '' && (
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
            {slot.location}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
  },
  stripe: {
    width: 6,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  time: {
    fontWeight: '700',
  },
  name: {
    fontWeight: '600',
  },
});
