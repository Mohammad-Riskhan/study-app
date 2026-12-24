import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

export default function TasksScreen() {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.md, paddingBottom: spacing.xl }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}>
            Tasks
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Manage tasks, deadlines & priorities
          </Text>
        </View>

        {/* Priority Filter Preview */}
        <View style={[styles.filterRow, { marginBottom: spacing.md }]}>
          {['All', 'Pending', 'Completed'].map((tab, idx) => (
            <View
              key={tab}
              style={[
                styles.filterTab,
                {
                  backgroundColor: idx === 0 ? colors.primary : colors.card,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs + 2,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: idx === 0 ? '#FFFFFF' : colors.textSecondary,
                    fontSize: typography.xs,
                  },
                ]}
              >
                {tab}
              </Text>
            </View>
          ))}
        </View>

        {/* Placeholder Task Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.taskTitle, { color: colors.text, fontSize: typography.base }]}>
              Complete Lab Sheet 4
            </Text>
            <View style={[styles.priorityBadge, { backgroundColor: colors.warningLight }]}>
              <Text style={[styles.priorityText, { color: colors.warning, fontSize: typography.xs }]}>
                Medium
              </Text>
            </View>
          </View>
          <Text style={[styles.subjectTag, { color: colors.primary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            📚 Data Structures & Algorithms
          </Text>
          <Text style={[styles.dueText, { color: colors.textSecondary, fontSize: typography.xs, marginTop: spacing.xs }]}>
            ⏰ Due tomorrow at 11:59 PM
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
  },
  header: {
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    borderWidth: 1,
  },
  filterText: {
    fontWeight: '600',
  },
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    fontWeight: '600',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priorityText: {
    fontWeight: '700',
  },
  subjectTag: {
    fontWeight: '600',
  },
  dueText: {
    fontWeight: '500',
  },
});

