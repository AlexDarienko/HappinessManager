import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import { palette, radii, spacing } from '../theme';

export type GoalDetailParams = {
  goalId: string;
  title: string;
  description?: string;
  timeframe: 'day' | 'week' | 'month' | 'year';
  is_completed: boolean;
};

type GoalDetailScreenProps = {
  database: Database;
  route: { params: GoalDetailParams };
  navigation: { goBack: () => void };
};

export default function GoalDetailScreen({ database, route, navigation }: GoalDetailScreenProps) {
  const { goalId, title, description, timeframe, is_completed: initialState } = route.params;
  const [isCompleted, setIsCompleted] = useState(initialState);

  const createdDate = useMemo(() => new Date().toLocaleDateString(), []);

  const toggleGoal = async () => {
    const record = await database.get('goals').find(goalId);
    await database.write(async () => {
      await (record as any).update((goal: any) => {
        goal.is_completed = !isCompleted;
      });
    });
    setIsCompleted((value) => !value);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>

      <Text style={styles.caption}>Goal</Text>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Timeframe</Text>
        <Text style={styles.value}>{timeframe}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Created</Text>
        <Text style={styles.value}>{createdDate}</Text>
      </View>

      {description ? (
        <View style={styles.card}>
          <Text style={styles.label}>Notes</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
      ) : null}

      <Pressable
        style={[styles.primaryButton, isCompleted && styles.primaryButtonActive]}
        onPress={() => void toggleGoal()}
      >
        <Text style={[styles.primaryButtonText, isCompleted && styles.primaryButtonTextActive]}>
          {isCompleted ? 'Goal completed' : 'Mark as complete'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
    paddingBottom: spacing.xxl,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },
  backButtonText: {
    color: palette.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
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
  label: {
    color: palette.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  description: {
    color: palette.text,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  primaryButton: {
    marginTop: spacing.xl,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: palette.bgSoft,
    borderWidth: 1,
    borderColor: palette.border,
  },
  primaryButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.text,
  },
  primaryButtonTextActive: {
    color: palette.bg,
  },
});
