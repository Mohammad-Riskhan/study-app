import { router } from 'expo-router';
import { useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { TaskRow } from '@/components/tasks/task-row';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { LoadState } from '@/components/ui/load-state';
import { useNow } from '@/hooks/use-now';
import { useTasks } from '@/hooks/use-tasks';
import { useTheme } from '@/hooks/use-theme';
import { filterTasks, groupTasks, type StatusFilter } from '@/services/task-list';

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];
const ALL_SUBJECTS = 'all';

export default function TasksScreen() {
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const { tasks, hasData, error, isLoading, reload, toggleCompleted } = useTasks();
  const [status, setStatus] = useState<StatusFilter>('pending');
  const [subjectId, setSubjectId] = useState(ALL_SUBJECTS);

  if (isLoading || (error && !hasData)) return <LoadState error={error} onRetry={reload} />;

  const subjects = new Map(
    tasks.map((task) => [
      task.subjectId,
      { value: task.subjectId, label: task.subjectName, color: task.subjectColor },
    ])
  );
  // The chosen subject may have lost its last task since it was picked.
  const activeSubject = subjects.has(subjectId) ? subjectId : ALL_SUBJECTS;
  const visible = filterTasks(tasks, {
    status,
    subjectId: activeSubject === ALL_SUBJECTS ? null : activeSubject,
  });

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <SectionList
        contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}
        keyExtractor={(task) => task.id}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}
            >
              Tasks
            </Text>
            {error && (
              <Text
                accessibilityRole="alert"
                style={{ color: colors.overdue, fontSize: typography.sm }}
              >
                {error}
              </Text>
            )}
            <ChoiceChips
              label="Status"
              options={STATUSES}
              selected={status}
              onSelect={setStatus}
            />
            {subjects.size > 1 && (
              <ChoiceChips
                label="Subject"
                options={[{ value: ALL_SUBJECTS, label: 'All subjects' }, ...subjects.values()]}
                selected={activeSubject}
                onSelect={setSubjectId}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="checkbox-outline"
            title={tasks.length === 0 ? 'No tasks yet' : 'Nothing here'}
            message={
              tasks.length === 0
                ? 'Add a tute, assignment or anything else you need to finish.'
                : 'No tasks match these filters.'
            }
          />
        }
        renderItem={({ item }) => (
          <TaskRow
            task={item}
            now={now}
            onPress={() => router.push({ pathname: '/task/[id]', params: { id: item.id } })}
            onToggle={() => void toggleCompleted(item)}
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
        sections={groupTasks(visible, now)}
        stickySectionHeadersEnabled={false}
      />
      <View style={{ padding: spacing.md }}>
        <Button label="Add task" onPress={() => router.push('/task/new')} />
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
