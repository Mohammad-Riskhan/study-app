import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { ExamProgress } from '@/components/exams/exam-progress';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { LoadState } from '@/components/ui/load-state';
import { useExam } from '@/hooks/use-exam';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { formatDue } from '@/utils/date';

const CONFIDENCE_LABELS = { weak: 'Weak', okay: 'Okay', strong: 'Strong' };

export default function ExamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing, typography } = useTheme();
  const now = useNow();
  const { exam, error, isLoading, reload, toggleRevised, remove } = useExam(id);

  if (isLoading || (error && !exam)) return <LoadState error={error} onRetry={reload} />;
  if (!exam) return <LoadState error="This exam no longer exists." />;

  return (
    <ScrollView
      contentContainerStyle={{ gap: spacing.md, padding: spacing.md, paddingBottom: spacing.xxl }}
      style={{ backgroundColor: colors.background }}
    >
      <Stack.Screen options={{ title: exam.title }} />
      {error && (
        <Text accessibilityRole="alert" style={{ color: colors.overdue, fontSize: typography.sm }}>
          {error}
        </Text>
      )}
      <Text style={{ color: colors.textSecondary, fontSize: typography.base }}>
        {exam.subjectName} · {formatDue(exam.examDate, now)}
        {exam.location ? ` · ${exam.location}` : ''}
      </Text>
      <ExamProgress exam={exam} now={now} />
      <View style={{ gap: spacing.sm }}>
        {exam.units.map((unit) => (
          <CheckRow
            key={unit.unitId}
            detail={CONFIDENCE_LABELS[unit.confidence]}
            isChecked={unit.isRevised}
            label={unit.name}
            onToggle={() => void toggleRevised(exam.id, unit)}
          />
        ))}
      </View>
      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <Button
          label="Edit exam"
          variant="secondary"
          onPress={() => router.push({ pathname: '/exam/[id]/edit', params: { id } })}
        />
        <Button
          label="Delete exam"
          variant="danger"
          onPress={async () => {
            if (await remove()) router.back();
          }}
        />
      </View>
    </ScrollView>
  );
}
