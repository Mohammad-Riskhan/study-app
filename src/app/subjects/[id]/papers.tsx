import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { MarksChart } from '@/components/papers/marks-chart';
import { PaperRow } from '@/components/papers/paper-row';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { usePapers } from '@/hooks/use-papers';
import { useTheme } from '@/hooks/use-theme';
import { chartPapers } from '@/services/papers';

export default function PapersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing } = useTheme();
  const { subject, papers, error, isLoading, reload } = usePapers(id);

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;
  if (!subject) return <LoadState error="This subject no longer exists." />;

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <Stack.Screen options={{ title: `${subject.name} papers` }} />
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        {papers.length === 0 && (
          <EmptyState
            icon="document-text-outline"
            title="No papers yet"
            message="Log each paper you do to see your marks over time."
          />
        )}
        {chartPapers(papers).map((chart) => (
          <MarksChart key={chart.part} chart={chart} />
        ))}
        <View style={{ gap: spacing.sm }}>
          {[...papers].reverse().map((paper) => (
            <PaperRow
              key={paper.id}
              paper={paper}
              onPress={() => router.push({ pathname: '/paper/[id]', params: { id: paper.id } })}
            />
          ))}
        </View>
      </ScrollView>
      <View style={{ padding: spacing.md }}>
        <Button
          label="Log a paper"
          onPress={() => router.push({ pathname: '/paper/new', params: { subjectId: id } })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
