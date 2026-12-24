import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { SubjectCard } from '@/components/subjects/subject-card';
import { Button } from '@/components/ui/button';
import { LoadState } from '@/components/ui/load-state';
import { useSubjects } from '@/hooks/use-subjects';
import { useTheme } from '@/hooks/use-theme';

export default function SubjectsScreen() {
  const { colors, spacing } = useTheme();
  const { subjects, error, isLoading, reload } = useSubjects();

  if (isLoading || error) return <LoadState error={error} onRetry={reload} />;

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <FlatList
        contentContainerStyle={{ gap: spacing.sm, padding: spacing.md }}
        data={subjects}
        keyExtractor={(subject) => subject.id}
        ListEmptyComponent={
          <EmptyState
            icon="library-outline"
            title="No subjects yet"
            message="Add your A/L subjects first. Tasks, exams and classes will use them."
          />
        }
        renderItem={({ item }) => (
          <SubjectCard
            subject={item}
            onPress={() => router.push({ pathname: '/subjects/[id]', params: { id: item.id } })}
          />
        )}
      />
      <View style={{ padding: spacing.md }}>
        <Button label="Add subject" onPress={() => router.push('/subjects/new')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
