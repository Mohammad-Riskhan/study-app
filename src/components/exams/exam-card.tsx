import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { describeCountdown, isPast } from '@/services/revision-pace';
import type { ExamWithUnits } from '@/types';
import { formatDue } from '@/utils/date';

import { ExamProgress } from './exam-progress';

interface ExamCardProps {
  exam: ExamWithUnits;
  now: Date;
  onPress: () => void;
}

export function ExamCard({ exam, now, onPress }: ExamCardProps) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius.md,
          gap: spacing.sm,
          opacity: pressed ? 0.8 : 1,
          padding: spacing.md,
        },
      ]}
    >
      <View style={[styles.header, { gap: spacing.sm }]}>
        <Text style={[styles.title, { color: colors.text, fontSize: typography.base }]}>
          {exam.title}
        </Text>
        {!isPast(exam, now) && (
          <Text style={[styles.countdown, { color: colors.primary, fontSize: typography.sm }]}>
            {describeCountdown(exam, now)}
          </Text>
        )}
      </View>
      <View style={styles.subject}>
        <View style={[styles.dot, { backgroundColor: exam.subjectColor }]} />
        <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
          {exam.subjectName}
        </Text>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
        {formatDue(exam.examDate, now)}
        {exam.location ? ` · ${exam.location}` : ''}
      </Text>
      <ExamProgress exam={exam} now={now} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
  },
  title: {
    flex: 1,
    fontWeight: '700',
  },
  countdown: {
    fontWeight: '700',
  },
  subject: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
