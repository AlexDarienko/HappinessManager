import React, { useCallback, useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Database } from '@nozbe/watermelondb';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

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
  const { t } = useLanguage();
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<GoalRecord | null>(null);

  const loadGoals = useCallback(async () => {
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
  }, [database]);

  useEffect(() => {
    void loadGoals();
  }, [loadGoals]);

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setTimeframe('week');
    setEditingGoalId(null);
  }, []);

  const onCreateGoal = async () => {
    if (!title.trim()) {
      return;
    }

    await database.write(async () => {
      if (editingGoalId) {
        const goal = await database.get('goals').find(editingGoalId);
        await (goal as any).update((record: any) => {
          record.title = title.trim();
          record.description = description.trim();
          record.timeframe = timeframe;
        });
        return;
      }

      await database.get('goals').create((goal: any) => {
        goal.title = title.trim();
        goal.description = description.trim();
        goal.timeframe = timeframe;
        goal.is_completed = false;
        goal.created_at = Date.now();
      });
    });

    resetForm();
    await loadGoals();
  };

  const startEditing = (goal: GoalRecord) => {
    setTitle(goal.title);
    setDescription(goal.description ?? '');
    setTimeframe(goal.timeframe);
    setEditingGoalId(goal.id);
  };

  const deleteGoal = useCallback(async () => {
    if (!goalToDelete) {
      return;
    }

    const goal = await database.get('goals').find(goalToDelete.id);
    await database.write(async () => {
      await (goal as any).markAsDeleted();
    });

    if (editingGoalId === goalToDelete.id) {
      resetForm();
    }
    setGoalToDelete(null);
    await loadGoals();
  }, [database, editingGoalId, goalToDelete, loadGoals, resetForm]);

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>{t('growth')}</Text>
        <Text style={styles.title}>{t('goals')}</Text>
      </View>

      <View style={styles.formCard}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={t('whatMatters')}
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder={t('briefIdea')}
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

        <View style={styles.formActions}>
          {editingGoalId ? (
            <Pressable style={styles.cancelEditButton} onPress={resetForm}>
              <Text style={styles.cancelEditButtonText}>{t('cancel')}</Text>
            </Pressable>
          ) : null}
          <Pressable style={styles.primaryButton} onPress={() => void onCreateGoal()}>
            <Text style={styles.primaryButtonText}>{editingGoalId ? t('saveChanges') : t('addGoal')}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {goals.map((goal) => (
          <View key={goal.id} style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Pressable
                disabled={!navigation}
                onPress={() => navigation?.navigate('GoalDetail', {
                  goalId: goal.id,
                  title: goal.title,
                  description: goal.description,
                  timeframe: goal.timeframe,
                  is_completed: goal.is_completed,
                })}
                style={styles.goalContent}
              >
                <Text style={styles.goalTitle}>{goal.title}</Text>
              </Pressable>
              <Text style={styles.goalTimeframe}>{goal.timeframe}</Text>
            </View>

            {goal.description ? <Text style={styles.goalDescription}>{goal.description}</Text> : null}
            <View style={styles.goalActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit ${goal.title}`}
                onPress={() => startEditing(goal)}
                style={styles.iconButton}
              >
                <Ionicons name="pencil-outline" color={palette.primary} size={19} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete ${goal.title}`}
                onPress={() => setGoalToDelete(goal)}
                style={styles.iconButton}
              >
                <Ionicons name="trash-outline" color={palette.muted} size={19} />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={goalToDelete !== null}
        onRequestClose={() => setGoalToDelete(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>{t('deleteGoal')}</Text>
            <Text style={styles.confirmText}>{t('removeGoal')}</Text>
            <View style={styles.confirmActions}>
              <Pressable onPress={() => setGoalToDelete(null)} style={styles.cancelDeleteButton}>
                <Text style={styles.cancelDeleteButtonText}>{t('cancel')}</Text>
              </Pressable>
              <Pressable onPress={() => void deleteGoal()} style={styles.deleteButton}>
                <Text style={styles.deleteButtonText}>{t('delete')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    flex: 1,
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
  goalContent: {
    flex: 1,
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
  formActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancelEditButton: {
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelEditButtonText: {
    color: palette.text,
    fontWeight: '600',
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  confirmCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.lg,
  },
  confirmTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '700',
  },
  confirmText: {
    color: palette.muted,
    fontSize: 16,
    marginTop: spacing.sm,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  cancelDeleteButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelDeleteButtonText: {
    color: palette.text,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#C74444',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
