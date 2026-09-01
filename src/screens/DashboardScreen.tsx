import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Database, Q } from '@nozbe/watermelondb';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, radii, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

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

const FREQUENCIES = ['daily', 'weekly'];

export default function DashboardScreen({ database, navigation }: DashboardScreenProps) {
  const { t } = useLanguage();
  const [habits, setHabits] = useState<HabitEntry[]>([]);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitFrequency, setNewHabitFrequency] = useState('daily');
  const [habitToDelete, setHabitToDelete] = useState<HabitEntry | null>(null);

  const todayStart = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, []);

  const loadHabits = useCallback(async () => {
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
  }, [database, todayStart]);

  useEffect(() => {
    void loadHabits();
  }, [loadHabits]);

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

      await loadHabits();
    },
    [database, loadHabits, todayStart],
  );

  const createHabit = useCallback(async () => {
    const title = newHabitTitle.trim();
    if (!title) {
      return;
    }

    await database.write(async () => {
      await database.get('habits').create((habit: any) => {
        habit.title = title;
        habit.frequency = newHabitFrequency;
        habit.streak_count = 0;
        habit.created_at = Date.now();
      });
    });

    setNewHabitTitle('');
    setNewHabitFrequency('daily');
    setCreateModalVisible(false);
    await loadHabits();
  }, [database, loadHabits, newHabitFrequency, newHabitTitle]);

  const deleteHabit = useCallback(async () => {
    if (!habitToDelete) {
      return;
    }

    const habitRecord = await database.get('habits').find(habitToDelete.id);
    const habitLogs = await database.get('habit_logs').query(Q.where('habit_id', habitToDelete.id)).fetch();

    await database.write(async () => {
      for (const log of habitLogs) {
        await (log as any).markAsDeleted();
      }
      await (habitRecord as any).markAsDeleted();
    });

    setHabitToDelete(null);
    await loadHabits();
  }, [database, habitToDelete, loadHabits]);

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.caption}>{t('today')}</Text>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{t('focus')}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('addHabit')}
            onPress={() => setCreateModalVisible(true)}
            style={styles.addButton}
          >
            <Ionicons name="add" color={palette.bg} size={28} />
          </Pressable>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>{t('dailyRhythm')}</Text>
        <Text style={styles.summaryValue}>{habits.filter((habit) => habit.isCompletedToday).length}/{habits.length} {t('habitsComplete')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {habits.map((habit) => (
          <View key={habit.id} style={[styles.habitCard, habit.isCompletedToday && styles.habitCardActive]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${habit.title}`}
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
              style={styles.habitMainButton}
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

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${habit.title}`}
              hitSlop={8}
              onPress={() => setHabitToDelete(habit)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" color={palette.muted} size={20} />
            </Pressable>
          </View>
        ))}
        {habits.length === 0 ? <Text style={styles.emptyState}>Add your first habit to begin.</Text> : null}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={isCreateModalVisible}
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('newHabit')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close new habit form"
                hitSlop={8}
                onPress={() => setCreateModalVisible(false)}
              >
                <Ionicons name="close" color={palette.muted} size={24} />
              </Pressable>
            </View>

            <TextInput
              autoFocus
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
              onSubmitEditing={() => void createHabit()}
              placeholder={t('habitName')}
              placeholderTextColor={palette.muted}
              returnKeyType="done"
              style={styles.input}
            />

            <Text style={styles.frequencyLabel}>{t('frequency')}</Text>
            <View style={styles.frequencyRow}>
              {FREQUENCIES.map((frequency) => (
                <Pressable
                  key={frequency}
                  onPress={() => setNewHabitFrequency(frequency)}
                  style={[styles.frequencyPill, newHabitFrequency === frequency && styles.frequencyPillActive]}
                >
                  <Text style={[styles.frequencyText, newHabitFrequency === frequency && styles.frequencyTextActive]}>
                    {frequency === 'daily' ? t('daily') : t('weekly')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={!newHabitTitle.trim()}
              onPress={() => void createHabit()}
              style={[styles.saveButton, !newHabitTitle.trim() && styles.saveButtonDisabled]}
            >
              <Text style={styles.saveButtonText}>{t('addHabit')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={habitToDelete !== null}
        onRequestClose={() => setHabitToDelete(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.modalTitle}>{t('deleteHabit')}</Text>
            <Text style={styles.confirmText}>
              {t('deleteHabitText')}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable onPress={() => setHabitToDelete(null)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </Pressable>
              <Pressable onPress={() => void deleteHabit()} style={styles.deleteConfirmButton}>
                <Text style={styles.deleteConfirmButtonText}>{t('delete')}</Text>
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
    marginBottom: spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
  habitMainButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
  deleteButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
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
  emptyState: {
    color: palette.muted,
    fontSize: 16,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  modalCard: {
    backgroundColor: palette.card,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '700',
  },
  input: {
    color: palette.text,
    backgroundColor: palette.bgSoft,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
  frequencyLabel: {
    color: palette.muted,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  frequencyPill: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  frequencyPillActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  frequencyText: {
    color: palette.text,
    textTransform: 'capitalize',
  },
  frequencyTextActive: {
    color: palette.bg,
    fontWeight: '700',
  },
  saveButton: {
    height: 50,
    marginTop: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primary,
    borderRadius: radii.md,
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: palette.bg,
    fontSize: 16,
    fontWeight: '700',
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
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.border,
  },
  confirmText: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  cancelButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelButtonText: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteConfirmButton: {
    backgroundColor: '#C74444',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  deleteConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
