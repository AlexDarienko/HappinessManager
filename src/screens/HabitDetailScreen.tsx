import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Database, Q } from '@nozbe/watermelondb';
import { palette, radii, spacing } from '../theme';

export type HabitDetailParams = {
  habitId: string;
  title: string;
  frequency: string;
  streak_count: number;
  isCompletedToday: boolean;
};

type HabitDetailScreenProps = {
  database: Database;
  route: { params: HabitDetailParams };
  navigation: { goBack: () => void };
};

export default function HabitDetailScreen({ database, route, navigation }: HabitDetailScreenProps) {
  const { habitId, title, frequency, streak_count, isCompletedToday: initialState } = route.params;
  const [isCompletedToday, setIsCompletedToday] = useState(initialState);
  const [currentStreak, setCurrentStreak] = useState(streak_count);

  const todayStart = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, []);

  const toggleHabit = async () => {
    const existingLog = await database
      .get('habit_logs')
      .query(Q.where('habit_id', habitId), Q.where('date', todayStart))
      .fetch();

    await database.write(async () => {
      if (existingLog.length > 0) {
        const record = existingLog[0] as any;
        await record.update((log: any) => {
          log.is_completed = !isCompletedToday;
        });
      } else {
        await database.get('habit_logs').create((log: any) => {
          log.habit_id = habitId;
          log.date = todayStart;
          log.is_completed = true;
        });
      }
    });

    const nextValue = !isCompletedToday;
    setIsCompletedToday(nextValue);
    setCurrentStreak((value) => (nextValue ? value : value));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>

      <Text style={styles.caption}>Habit</Text>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Frequency</Text>
        <Text style={styles.value}>{frequency}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Current streak</Text>
        <Text style={styles.value}>{currentStreak} days</Text>
      </View>

      <Pressable
        style={[styles.primaryButton, isCompletedToday && styles.primaryButtonActive]}
        onPress={() => void toggleHabit()}
      >
        <Text style={[styles.primaryButtonText, isCompletedToday && styles.primaryButtonTextActive]}>
          {isCompletedToday ? 'Completed today' : 'Mark complete'}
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
  label: {
    color: palette.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    color: palette.text,
    fontSize: 24,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  primaryButton: {
    marginTop: spacing.xl,
    height: 52,
    borderRadius: radii.md,
    backgroundColor: palette.bgSoft,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  primaryButtonText: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '700',
  },
  primaryButtonTextActive: {
    color: palette.bg,
  },
});
