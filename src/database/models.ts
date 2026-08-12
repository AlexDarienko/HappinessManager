import { Model } from '@nozbe/watermelondb';
import { field, text, writer } from '@nozbe/watermelondb/decorators';

export class Goal extends Model {
  static table = 'goals';

  @text('title') title: string;
  @text('description') description?: string | null;
  @text('timeframe') timeframe: 'day' | 'week' | 'month' | 'year';
  @field('is_completed') is_completed: boolean;
  @field('created_at') created_at: number;
  @field('deadline') deadline?: number | null;

  @writer async toggleComplete() {
    await this.update((goal) => {
      goal.is_completed = !goal.is_completed;
    });
  }
}

export class Habit extends Model {
  static table = 'habits';

  @text('title') title: string;
  @text('frequency') frequency: string;
  @field('streak_count') streak_count: number;
  @field('created_at') created_at: number;
}

export class HabitLog extends Model {
  static table = 'habit_logs';

  @text('habit_id') habit_id: string;
  @field('date') date: number;
  @field('is_completed') is_completed: boolean;
}

export class EmotionLog extends Model {
  static table = 'emotion_logs';

  @field('date') date: number;
  @field('mood_level') mood_level: number;
  @text('triggers') triggers?: string | null;
  @text('gratitude_note') gratitude_note?: string | null;
}
