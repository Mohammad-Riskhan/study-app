import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { SlotRow } from '@/components/timetable/slot-row';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { LoadState } from '@/components/ui/load-state';
import { DAYS } from '@/constants/days';
import { useNow } from '@/hooks/use-now';
import { useSlots } from '@/hooks/use-slots';
import { useTheme } from '@/hooks/use-theme';
import { planDay } from '@/services/timetable';
import { formatClock } from '@/utils/date';

export default function TimetableScreen() {
  const { colors, spacing, typography } = useTheme();
  const today = useNow().getDay();
  const [chosenDay, setChosenDay] = useState<number | null>(null);
  const { slots, error, isLoading, reload } = useSlots();

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  const day = chosenDay ?? today;
  const items = planDay(slots, day);

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}>
        <Text
          accessibilityRole="header"
          style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}
        >
          Timetable
        </Text>
        <View style={{ marginBottom: spacing.sm }}>
          <ChoiceChips label="Day" options={DAYS} selected={day} onSelect={setChosenDay} />
        </View>
        {items.length === 0 && (
          <EmptyState
            icon="calendar-outline"
            title="Nothing on this day"
            message="Add school, tuition and self-study times to see your free time."
          />
        )}
        {items.map((item) =>
          item.kind === 'slot' ? (
            <SlotRow
              key={item.slot.id}
              slot={item.slot}
              onPress={() => router.push({ pathname: '/slot/[id]', params: { id: item.slot.id } })}
            />
          ) : (
            <Text
              key={`free-${item.startTime}`}
              style={{
                color: colors.textSecondary,
                fontSize: typography.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
              }}
            >
              Free {formatClock(item.startTime)} – {formatClock(item.endTime)}
            </Text>
          )
        )}
      </ScrollView>
      <View style={{ padding: spacing.md }}>
        <Button
          label="Add class or study time"
          onPress={() => router.push({ pathname: '/slot/new', params: { day } })}
        />
      </View>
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
