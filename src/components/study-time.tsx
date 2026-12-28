import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { formatDuration, type WeeklyReview } from '@/services/weekly-review';

/** Study time per subject. Bars share one scale, set by the most studied subject. */
export function StudyTime({ subjects }: Pick<WeeklyReview, 'subjects'>) {
  const { colors, radius, spacing, typography } = useTheme();
  const longest = Math.max(1, ...subjects.map(({ minutes }) => minutes));

  return (
    <View style={{ gap: spacing.md }}>
      {subjects.map(({ id, name, minutes }) => (
        <View key={id} accessible style={{ gap: spacing.xs }}>
          <View style={[styles.labels, { gap: spacing.md }]}>
            <Text style={[styles.name, { color: colors.text, fontSize: typography.sm }]}>
              {name}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
              {formatDuration(minutes)}
            </Text>
          </View>
          {minutes > 0 && (
            <View
              style={{
                backgroundColor: colors.primary,
                borderBottomRightRadius: radius.xs,
                borderTopRightRadius: radius.xs,
                height: 8,
                width: `${(minutes / longest) * 100}%`,
              }}
            />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontWeight: '600',
  },
});
