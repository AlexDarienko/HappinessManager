import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Database, Q } from '@nozbe/watermelondb';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, radii, spacing } from '../theme';

type HabitEntry = {
  id: string;
  title: string;
  frequency: string;
  streak_count: number;
  created_at: number;
  isCompletedToday: boolean;
};

type RootStackParamList = {
  HabitDetail: {
    habitId: string;
    title: string;
    frequency: string;
    streak_count: number;
    isCompletedToday: boolean;
  };
};

type DashboardScreenProps = {
  database: Database;
  navigation?: NativeStackNavigationProp<RootStackParamList, 'HabitDetail'>;
};

export default function DashboardScreen({ database, navigation }: DashboardScreenProps) {
  const [habits, setHabits] = useState<HabitEntry[]>([]);

  const todayStart = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, []);

  useEffect(() => {
    void (async () => {
      const habitRecords = await database.get('habits').query().fetch();
      const nextHabits: HabitEntry[] = [];

      for (const habit of habitRecords) {
        const habitId = String((habit as any).id);
        const logs = await database
          .get('habit_logs')
          .query(Q.where('habit_id', habitId), Q.where('date', todayStart))
          .fetch();

        nextHabits.push({
          id: habitId,
          title: String((habit as any).title),
          frequency: String((habit as any).frequency),
          streak_count: Number((habit as any).streak_count),
          created_at: Number((habit as any).created_at),
          isCompletedToday: logs.some((entry) => Boolean((entry as any).is_completed)),
        });
      }

      setHabits(nextHabits);
    })();
  }, [database, todayStart]);

  const toggleHabit = useCallback(
    async (habitId: string, isCompleted: boolean) => {
      const existingLog = await database
        .get('habit_logs')
        .query(Q.where('habit_id', habitId), Q.where('date', todayStart))
        .fetch();

      await database.write(async () => {
        if (existingLog.length > 0) {
          const current = existingLog[0] as any;
          await current.update((log: any) => {
            log.is_completed = !isCompleted;
          });
          return;
        }

        await database.get('habit_logs').create((log: any) => {
          log.habit_id = habitId;
          log.date = todayStart;
          log.is_completed = true;
        });
      });

      const updatedHabitRecords = await database.get('habits').query().fetch();
      const nextHabits: HabitEntry[] = [];

      for (const habit of updatedHabitRecords) {
        const targetId = String((habit as any).id);
        const logs = await database
          .get('habit_logs')
          .query(Q.where('habit_id', targetId), Q.where('date', todayStart))
          .fetch();

        nextHabits.push({
          id: targetId,
          title: String((habit as any).title),
          frequency: String((habit as any).frequency),
          streak_count: Number((habit as any).streak_count),
          created_at: Number((habit as any).created_at),
          isCompletedToday: logs.some((entry) => Boolean((entry as any).is_completed)),
        });
      }

      setHabits(nextHabits);
    },
    [database, todayStart],
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>Today</Text>
        <Text style={styles.title}>Focus</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Daily rhythm</Text>
        <Text style={styles.summaryValue}>{habits.filter((habit) => habit.isCompletedToday).length}/{habits.length} habits complete</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {habits.map((habit) => (
          <Pressable
            key={habit.id}
            onPress={() => {
              if (navigation) {
                navigation.navigate('HabitDetail', {
                  habitId: habit.id,
                  title: habit.title,
                  frequency: habit.frequency,
                  streak_count: habit.streak_count,
                  isCompletedToday: habit.isCompletedToday,
                });
                return;
              }
              void toggleHabit(habit.id, habit.isCompletedToday);
            }}
            style={[styles.habitCard, habit.isCompletedToday && styles.habitCardActive]}
            hitSlop={8}
          >
            <View style={styles.checkBoxWrap}>
              <View style={[styles.checkBox, habit.isCompletedToday && styles.checkBoxActive]}>
                {habit.isCompletedToday ? <Text style={styles.checkMark}>✓</Text> : null}
              </View>
            </View>

            <View style={styles.habitContent}>
              <Text style={styles.habitTitle}>{habit.title}</Text>
              <Text style={styles.habitMeta}>{habit.frequency} • {habit.streak_count} day streak</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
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
  headerWrap: {
    marginBottom: spacing.xl,
  },
  caption: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  title: {
    color: palette.text,
    fontSize: 36,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  summaryLabel: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  summaryValue: {
    marginTop: spacing.sm,
    color: palette.text,
    fontSize: 22,
    fontWeight: '600',
  },
  list: {
    gap: spacing.md,
    paddingBottom: 40,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: palette.cardSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
  },
  habitCardActive: {
    backgroundColor: '#1E3B33',
    borderColor: palette.primaryStrong,
  },
  checkBoxWrap: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: palette.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  checkMark: {
    color: palette.bg,
    fontWeight: '700',
  },
  habitContent: {
    flex: 1,
  },
  habitTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '600',
  },
  habitMeta: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 4,
  },
});
