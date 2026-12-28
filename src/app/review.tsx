import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StudyTime } from '@/components/study-time';
import { Card } from '@/components/ui/card';
import { LinkRow } from '@/components/ui/link-row';
import { LoadState } from '@/components/ui/load-state';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { useWeeklyReview } from '@/hooks/use-weekly-review';
import { formatDuration, reviewWeek } from '@/services/weekly-review';
import { formatDayAndMonth, formatDue } from '@/utils/date';

export default function ReviewScreen() {
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const { data, error, reload } = useWeeklyReview();

  if (!data) return <LoadState error={error} onRetry={reload} />;

  const review = reviewWeek(now, data);
  const facts = [
    { label: 'Tasks done', amount: String(review.tasksDone) },
    { label: 'Studied', amount: formatDuration(review.studyMinutes) },
    { label: 'Papers done', amount: String(review.papersDone) },
  ];
  const caption = { color: colors.textSecondary, fontSize: typography.sm };

  return (
    <ScrollView
      contentContainerStyle={{ gap: spacing.md, padding: spacing.md, paddingBottom: spacing.xxl }}
      style={{ backgroundColor: colors.background }}
    >
      <Text style={{ color: colors.textSecondary, fontSize: typography.base }}>
        {formatDayAndMonth(review.from)} – {formatDayAndMonth(review.to)}
      </Text>
      <View style={[styles.facts, { gap: spacing.md }]}>
        {facts.map(({ label, amount }) => (
          <View key={label} accessible style={styles.fact}>
            <Text style={[styles.amount, { color: colors.text, fontSize: typography.xl }]}>
              {amount}
            </Text>
            <Text style={caption}>{label}</Text>
          </View>
        ))}
      </View>

      <Card title="For the coming week">
        <Text style={{ color: colors.text, fontSize: typography.base }}>{review.suggestion}</Text>
      </Card>

      <Card title="Study time">
        {review.studyMinutes === 0 ? (
          <Text style={caption}>
            No focus sessions this week. Start one from the Now card and its time shows up here.
          </Text>
        ) : (
          <>
            <StudyTime subjects={review.subjects} />
            {review.leastStudied && (
              <Text style={caption}>{review.leastStudied} got the least time.</Text>
            )}
          </>
        )}
      </Card>

      {review.catchUps.length > 0 && (
        <View style={{ gap: spacing.sm }}>
          <Text
            accessibilityRole="header"
            style={[styles.heading, { color: colors.text, fontSize: typography.lg }]}
          >
            Classes to catch up on
          </Text>
          {review.catchUps.map((task) => (
            <LinkRow
              key={task.id}
              detail={`Due ${formatDue(task.dueDate, now)}`}
              label={task.title}
              onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fact: {
    flexGrow: 1,
  },
  amount: {
    fontWeight: '800',
  },
  heading: {
    fontWeight: '700',
  },
});
