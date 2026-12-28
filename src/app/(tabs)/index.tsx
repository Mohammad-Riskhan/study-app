import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { RunningSession } from '@/components/focus/running-session';
import { NowCard } from '@/components/now-card';
import { SampleDataBanner } from '@/components/sample-data-banner';
import { TaskRow } from '@/components/tasks/task-row';
import { Button } from '@/components/ui/button';
import { LinkRow } from '@/components/ui/link-row';
import { LoadState } from '@/components/ui/load-state';
import { useNow } from '@/hooks/use-now';
import { usePlan } from '@/hooks/use-plan';
import { useTheme } from '@/hooks/use-theme';
import { withoutMissedToday } from '@/services/attendance';
import { summariseDay } from '@/services/day-summary';
import { getNextAction, isSnoozed, type NextAction } from '@/services/next-action';
import { isPast } from '@/services/revision-pace';
import { groupTasks } from '@/services/task-list';
import { isReviewDay } from '@/services/weekly-review';
import { dateToDay, formatTodayDate } from '@/utils/date';

export default function TodayScreen() {
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const {
    plan,
    error,
    reload,
    toggleCompleted,
    snoozeTask,
    toggleRevised,
    snoozeUnit,
    markMissed,
    loadSample,
    clearSample,
  } = usePlan();

  if (!plan) return <LoadState error={error} onRetry={reload} />;

  const { tasks, exams, session } = plan;
  const today = { tasks, exams, slots: withoutMissedToday(plan.slots, plan.missed, now) };
  const action = getNextAction(now, today);
  const facts = summariseDay(now, today);
  const isAnythingSetAside =
    tasks.some((task) => task.completedAt === null && isSnoozed(task, now)) ||
    exams.some(
      (exam) =>
        !isPast(exam, now) && exam.units.some((unit) => !unit.isRevised && isSnoozed(unit, now))
    );
  const dueNow = groupTasks(tasks, now)
    .filter(({ title }) => title === 'Overdue' || title === 'Today')
    .flatMap(({ data }) => data)
    .filter((task) => action?.kind !== 'task' || task.id !== action.task.id);
  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });

  const open = (chosen: NextAction) => {
    if (chosen.kind === 'task') openTask(chosen.task.id);
    if (chosen.kind === 'unit') {
      router.push({ pathname: '/exam/[id]', params: { id: chosen.exam.id } });
    }
  };
  const start = (chosen: NextAction) => {
    if (chosen.kind === 'task') {
      const { id, subjectId } = chosen.task;
      router.push({ pathname: '/focus', params: { subjectId, taskId: id } });
    }
    if (chosen.kind === 'unit') {
      const { id, subjectId } = chosen.exam;
      router.push({
        pathname: '/focus',
        params: { subjectId, unitId: chosen.unit.unitId, examId: id },
      });
    }
  };
  const complete = async (chosen: NextAction) => {
    if (chosen.kind === 'task') await toggleCompleted(chosen.task);
    if (chosen.kind === 'unit') await toggleRevised(chosen.exam.id, chosen.unit);
  };
  const setAside = async (chosen: NextAction) => {
    if (chosen.kind === 'task') await snoozeTask(chosen.task);
    if (chosen.kind === 'unit') await snoozeUnit(chosen.exam.id, chosen.unit);
  };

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

        {plan.hasSampleData && <SampleDataBanner onClear={() => void clearSample()} />}

        {session && (
          <RunningSession now={now} session={session} onPress={() => router.push('/focus')} />
        )}

        {action ? (
          <NowCard
            action={action}
            onDone={() => void complete(action)}
            onMissed={() => {
              if (action.kind === 'class') void markMissed(action.slot, dateToDay(now));
            }}
            onNotNow={() => void setAside(action)}
            onOpen={() => open(action)}
            onStart={() => start(action)}
          />
        ) : isAnythingSetAside ? (
          <EmptyState
            icon="time-outline"
            title="Nothing right now"
            message="You set everything aside. It will come back here soon."
          />
        ) : (
          <EmptyState
            icon="checkmark-circle-outline"
            title="All clear!"
            message="Add a task and it will show up here when it matters."
          />
        )}

        {plan.isEmpty && (
          <Button
            label="Try it with sample data"
            variant="secondary"
            onPress={() => void loadSample()}
          />
        )}

        {facts.length > 0 && (
          <Text style={{ color: colors.textSecondary, fontSize: typography.sm }}>
            {facts.join(' · ')}
          </Text>
        )}

        {isReviewDay(now) && (
          <LinkRow
            label="Your week in review"
            detail="What you got done, and where to start next week"
            onPress={() => router.push('/review')}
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
