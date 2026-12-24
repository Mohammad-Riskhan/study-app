import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

export default function ExamsScreen() {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, { padding: spacing.md, paddingBottom: spacing.xl }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xxl }]}>
            Exams & Topics
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Countdown and topic revision progress
          </Text>
        </View>

        {/* Placeholder Exam Card */}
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
          <View style={styles.cardTop}>
            <View>
              <Text style={[styles.examTitle, { color: colors.text, fontSize: typography.base }]}>
                Midterm Exam
              </Text>
              <Text style={[styles.subjectName, { color: colors.primary, fontSize: typography.xs, marginTop: 2 }]}>
                Database Management Systems
              </Text>
            </View>
            <View style={[styles.countdownBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.countdownText, { color: colors.primary, fontSize: typography.xs }]}>
                8 days left
              </Text>
            </View>
          </View>

          {/* Progress Bar Preview */}
          <View style={[styles.progressSection, { marginTop: spacing.md }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.textSecondary, fontSize: typography.xs }]}>
                Topics Completed
              </Text>
              <Text style={[styles.progressPercent, { color: colors.text, fontSize: typography.xs }]}>
                5/12 topics (42%)
              </Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.border, borderRadius: radius.full, marginTop: 6 }]}>
              <View style={[styles.progressFill, { width: '42%', backgroundColor: colors.primary, borderRadius: radius.full }]} />
            </View>
          </View>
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
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  examTitle: {
    fontWeight: '700',
  },
  subjectName: {
    fontWeight: '600',
  },
  countdownBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countdownText: {
    fontWeight: '700',
  },
  progressSection: {
    width: '100%',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontWeight: '500',
  },
  progressPercent: {
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});

