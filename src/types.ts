export type Timeframe = 'day' | 'week' | 'month' | 'year';

export type GoalRecord = {
  id: string;
  title: string;
  description?: string;
  timeframe: Timeframe;
  is_completed: boolean;
  created_at: number;
  deadline?: number;
};

export type HabitRecord = {
  id: string;
  title: string;
  frequency: string;
  streak_count: number;
  created_at: number;
};

export type HabitLogRecord = {
  id: string;
  habit_id: string;
  date: number;
  is_completed: boolean;
};

export type EmotionLogRecord = {
  id: string;
  date: number;
  mood_level: number;
  triggers?: string[];
  gratitude_note?: string;
};
