import { Database, Q } from '@nozbe/watermelondb';

export type DailyAnalytics = {
  habitCompletionRate: number;
  averageMood: number;
  completedHabits: number;
  totalHabits: number;
};

export async function computeDailyAnalytics(database: Database): Promise<DailyAnalytics> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const habits = await database.get('habits').query().fetch();
  const completedLogs = await database
    .get('habit_logs')
    .query(
      Q.where('date', Q.gte(todayStart.getTime())),
      Q.where('date', Q.lte(todayEnd.getTime())),
      Q.where('is_completed', true),
    )
    .fetch();

  const moodLogs = await database
    .get('emotion_logs')
    .query(
      Q.where('date', Q.gte(todayStart.getTime())),
      Q.where('date', Q.lte(todayEnd.getTime())),
    )
    .fetch();

  const totalHabits = habits.length;
  const completedHabits = completedLogs.length;
  const habitCompletionRate = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;

  const averageMood =
    moodLogs.length > 0
      ? moodLogs.reduce((sum, entry) => sum + Number((entry as any).mood_level), 0) / moodLogs.length
      : 0;

  return {
    habitCompletionRate,
    averageMood,
    completedHabits,
    totalHabits,
  };
}
