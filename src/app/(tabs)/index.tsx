import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { NowCard } from '@/components/tasks/now-card';
import { TaskRow } from '@/components/tasks/task-row';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useNow } from '@/hooks/use-now';
import { useTasks } from '@/hooks/use-tasks';
import { useTheme } from '@/hooks/use-theme';
import { getNextAction } from '@/services/next-action';
import { groupTasks } from '@/services/task-list';
import { formatTodayDate } from '@/utils/date';

export default function TodayScreen() {
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const { tasks, hasData, error, isLoading, reload, toggleCompleted, snooze } = useTasks();

  if (isLoading || (error && !hasData)) return <LoadState error={error} onRetry={reload} />;

  const action = getNextAction(now, tasks);
  const pendingCount = tasks.filter((task) => task.completedAt === null).length;
  const dueNow = groupTasks(tasks, now)
    .filter(({ title }) => title === 'Overdue' || title === 'Today')
    .flatMap(({ data }) => data)
    .filter((task) => task.id !== action?.task.id);
  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        <View>
          <Text style={[styles.date, { color: colors.textSecondary, fontSize: typography.sm }]}>
            {formatTodayDate(now)}
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}
          >
            Today
          </Text>
        </View>

        {error && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.overdue, fontSize: typography.sm }}
          >
            {error}
          </Text>
        )}

        {action ? (
          <NowCard
            action={action}
            onDone={() => void toggleCompleted(action.task)}
            onNotNow={() => void snooze(action.task)}
            onOpen={() => openTask(action.task.id)}
          />
        ) : pendingCount > 0 ? (
          <EmptyState
            icon="time-outline"
            title="Nothing right now"
            message="You set your tasks aside. They will come back here soon."
          />
        ) : (
          <EmptyState
            icon="checkmark-circle-outline"
            title="All clear!"
            message="Add a task and it will show up here when it matters."
          />
        )}

        {dueNow.length > 0 && (
          <View style={{ gap: spacing.sm }}>
            <Text
              accessibilityRole="header"
              style={[styles.heading, { color: colors.text, fontSize: typography.lg }]}
            >
              Also due
            </Text>
            {dueNow.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                now={now}
                onPress={() => openTask(task.id)}
                onToggle={() => void toggleCompleted(task)}
              />
            ))}
          </View>
        )}
      </ScrollView>
      <View style={{ padding: spacing.md }}>
        <Button
          label="Add task"
          variant={action ? 'secondary' : 'primary'}
          onPress={() => router.push('/task/new')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  date: {
    fontWeight: '600',
  },
  title: {
    fontWeight: '800',
  },
  heading: {
    fontWeight: '700',
  },
});
