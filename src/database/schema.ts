import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const appDatabaseSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'goals',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'timeframe', type: 'string' },
        { name: 'is_completed', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'deadline', type: 'number', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'habits',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'frequency', type: 'string' },
        { name: 'streak_count', type: 'number' },
        { name: 'created_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'habit_logs',
      columns: [
        { name: 'habit_id', type: 'string' },
        { name: 'date', type: 'number' },
        { name: 'is_completed', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'emotion_logs',
      columns: [
        { name: 'date', type: 'number' },
        { name: 'mood_level', type: 'number' },
        { name: 'triggers', type: 'string', isOptional: true },
        { name: 'gratitude_note', type: 'string', isOptional: true },
      ],
    }),
  ],
});
