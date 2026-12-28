import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { paperName, percentOf } from '@/services/papers';
import type { Paper } from '@/types';
import { formatShortDate } from '@/utils/date';

export function PaperRow({ paper, onPress }: { paper: Paper; onPress: () => void }) {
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
          gap: spacing.md,
          opacity: pressed ? 0.8 : 1,
          padding: spacing.md,
        },
      ]}
    >
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.text, fontSize: typography.base }]}>
          {paperName(paper)}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
          {formatShortDate(new Date(paper.doneAt))} · {paper.marks} of {paper.totalMarks}
        </Text>
      </View>
      <Text style={[styles.percent, { color: colors.text, fontSize: typography.lg }]}>
        {percentOf(paper)}%
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontWeight: '600',
  },
  percent: {
    fontWeight: '700',
  },
});
