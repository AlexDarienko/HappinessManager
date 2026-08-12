import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import { computeDailyAnalytics, DailyAnalytics } from '../services/analytics';
import { palette, radii, spacing } from '../theme';

type AnalyticsScreenProps = {
  database: Database;
};

export default function AnalyticsScreen({ database }: AnalyticsScreenProps) {
  const [analytics, setAnalytics] = useState<DailyAnalytics>({
    habitCompletionRate: 0,
    averageMood: 0,
    completedHabits: 0,
    totalHabits: 0,
  });

  useEffect(() => {
    void (async () => {
      const result = await computeDailyAnalytics(database);
      setAnalytics(result);
    })();
  }, [database]);

  return (
    <View style={styles.container}>
      <Text style={styles.caption}>Pattern awareness</Text>
      <Text style={styles.title}>Insights</Text>

      <View style={styles.card}>
        <Text style={styles.metricLabel}>Habit completion</Text>
        <Text style={styles.metricValue}>{analytics.habitCompletionRate.toFixed(0)}%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.metricLabel}>Average mood</Text>
        <Text style={styles.metricValue}>{analytics.averageMood.toFixed(1)}/5</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.metricLabel}>Today’s summary</Text>
        <Text style={styles.metricValue}>{analytics.completedHabits}/{analytics.totalHabits} habits</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    color: palette.text,
    fontSize: 34,
    fontWeight: '700',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
});
