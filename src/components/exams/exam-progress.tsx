import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { getRevisionPace, isPast } from '@/services/revision-pace';
import type { ExamWithUnits } from '@/types';

interface ExamProgressProps {
  exam: ExamWithUnits;
  now: Date;
}

/** Units revised, a progress bar, and the pace needed to finish in time. */
export function ExamProgress({ exam, now }: ExamProgressProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const pace = getRevisionPace(exam, now);
  const secondary = { color: colors.textSecondary, fontSize: typography.sm };

  if (pace.total === 0) return <Text style={secondary}>No units added</Text>;

  const progress = { flex: pace.revised };
  const remaining = { flex: pace.left };
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={secondary}>
        {pace.revised} of {pace.total} units revised
      </Text>
      <View
        style={[styles.track, { backgroundColor: colors.border, borderRadius: radius.full }]}
      >
        <View style={[progress, { backgroundColor: colors.primary }]} />
        <View style={remaining} />
      </View>
      {!isPast(exam, now) && (
        <Text
          style={{
            color: pace.isBehind ? colors.warningText : colors.textSecondary,
            fontSize: typography.sm,
            fontWeight: pace.isBehind ? '700' : '400',
          }}
        >
          {pace.left === 0
            ? 'All units revised'
            : `${pace.isBehind ? 'Behind · ' : ''}revise ${pace.perDay} a day to finish in time`}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    height: 8,
    overflow: 'hidden',
  },
});
