import { router } from 'expo-router';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { ExamCard } from '@/components/exams/exam-card';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useExams } from '@/hooks/use-exams';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { isPast } from '@/services/revision-pace';

export default function ExamsScreen() {
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const { exams, error, isLoading, reload } = useExams();

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  const sections = [
    { title: 'Upcoming', data: exams.filter((exam) => !isPast(exam, now)) },
    { title: 'Past', data: exams.filter((exam) => isPast(exam, now)).reverse() },
  ].filter((section) => section.data.length > 0);

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <SectionList
        contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}
        keyExtractor={(exam) => exam.id}
        ListHeaderComponent={
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}
          >
            Exams
          </Text>
        }
        ListEmptyComponent={
          <EmptyState
            icon="school-outline"
            title="No exams yet"
            message="Add a term test or your final A/L to see a countdown and track revision."
          />
        }
        renderItem={({ item }) => (
          <ExamCard
            exam={item}
            now={now}
            onPress={() => router.push({ pathname: '/exam/[id]', params: { id: item.id } })}
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text
            accessibilityRole="header"
            style={[
              styles.heading,
              { color: colors.text, fontSize: typography.lg, marginTop: spacing.md },
            ]}
          >
            {section.title}
          </Text>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
      />
      <View style={{ gap: spacing.sm, padding: spacing.md }}>
        <Button
          label="Log a paper you did"
          variant="secondary"
          onPress={() => router.push('/paper/new')}
        />
        <Button label="Add exam" onPress={() => router.push('/exam/new')} />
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
  heading: {
    fontWeight: '700',
  },
});
