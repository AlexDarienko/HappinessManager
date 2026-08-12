import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, radii, spacing } from '../theme';

type Timeframe = 'day' | 'week' | 'month' | 'year';

type GoalRecord = {
  id: string;
  title: string;
  description?: string;
  timeframe: Timeframe;
  is_completed: boolean;
  created_at: number;
};

type RootStackParamList = {
  GoalDetail: {
    goalId: string;
    title: string;
    description?: string;
    timeframe: Timeframe;
    is_completed: boolean;
  };
};

type GoalsScreenProps = {
  database: Database;
  navigation?: NativeStackNavigationProp<RootStackParamList, 'GoalDetail'>;
};

const PERIODS: Timeframe[] = ['day', 'week', 'month', 'year'];

export default function GoalsScreen({ database, navigation }: GoalsScreenProps) {
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState<Timeframe>('week');

  useEffect(() => {
    void (async () => {
      const records = await database.get('goals').query().fetch();
      setGoals(
        records.map((goal) => ({
          id: String((goal as any).id),
          title: String((goal as any).title),
          description: (goal as any).description ? String((goal as any).description) : undefined,
          timeframe: (goal as any).timeframe,
          is_completed: Boolean((goal as any).is_completed),
          created_at: Number((goal as any).created_at),
        })),
      );
    })();
  }, [database]);

  const onCreateGoal = async () => {
    if (!title.trim()) {
      return;
    }

    await database.write(async () => {
      await database.get('goals').create((goal: any) => {
        goal.title = title.trim();
        goal.description = description.trim();
        goal.timeframe = timeframe;
        goal.is_completed = false;
        goal.created_at = Date.now();
      });
    });

    const records = await database.get('goals').query().fetch();
    setGoals(
      records.map((goal) => ({
        id: String((goal as any).id),
        title: String((goal as any).title),
        description: (goal as any).description ? String((goal as any).description) : undefined,
        timeframe: (goal as any).timeframe,
        is_completed: Boolean((goal as any).is_completed),
        created_at: Number((goal as any).created_at),
      })),
    );

    setTitle('');
    setDescription('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>Growth</Text>
        <Text style={styles.title}>Goals</Text>
      </View>

      <View style={styles.formCard}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="What matters most today?"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Brief idea or next step"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.textArea]}
          multiline
        />

        <View style={styles.segmentRow}>
          {PERIODS.map((period) => (
            <Pressable
              key={period}
              onPress={() => setTimeframe(period)}
              style={[styles.pill, timeframe === period && styles.pillActive]}
            >
              <Text style={[styles.pillText, timeframe === period && styles.pillTextActive]}>{period}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.primaryButton} onPress={() => void onCreateGoal()}>
          <Text style={styles.primaryButtonText}>Add goal</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {goals.map((goal) => (
          <Pressable
            key={goal.id}
            onPress={() => {
              if (navigation) {
                navigation.navigate('GoalDetail', {
                  goalId: goal.id,
                  title: goal.title,
                  description: goal.description,
                  timeframe: goal.timeframe,
                  is_completed: goal.is_completed,
                });
              }
            }}
            style={styles.goalCard}
          >
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalTimeframe}>{goal.timeframe}</Text>
            </View>

            {goal.description ? <Text style={styles.goalDescription}>{goal.description}</Text> : null}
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
    marginBottom: spacing.lg,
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
  },
  formCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: spacing.lg,
  },
  input: {
    backgroundColor: palette.bgSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: palette.text,
    fontSize: 16,
    marginBottom: spacing.md,
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  segmentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: palette.bgSoft,
    borderWidth: 1,
    borderColor: palette.border,
  },
  pillActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  pillText: {
    textTransform: 'capitalize',
    color: palette.text,
  },
  pillTextActive: {
    color: palette.bg,
    fontWeight: '700',
  },
  primaryButton: {
    height: 48,
    backgroundColor: palette.primary,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: palette.bg,
    fontSize: 16,
    fontWeight: '700',
  },
  list: {
    gap: spacing.md,
    paddingBottom: 32,
  },
  goalCard: {
    backgroundColor: palette.cardSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  goalTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  goalTimeframe: {
    color: palette.primary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: spacing.sm,
  },
  goalDescription: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
