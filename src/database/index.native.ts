import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { appDatabaseSchema } from './schema';
import { EmotionLog, Goal, Habit, HabitLog } from './models';
import { getOrCreateEncryptionKey } from '../lib/secureStorage';

type DatabaseInstance = Database & {
  collections: {
    goals: any;
    habits: any;
    habit_logs: any;
    emotion_logs: any;
  };
};

export async function createDatabase(): Promise<DatabaseInstance> {
  const encryptionKey = await getOrCreateEncryptionKey();
  void encryptionKey;

  const adapter = new SQLiteAdapter({
    dbName: 'happiness-manager-db',
    schema: appDatabaseSchema,
    jsi: true,
    onSetUpError: (error) => {
      console.error('WatermelonDB setup error', error);
    },
  });

  const database = new Database({
    adapter,
    modelClasses: [Goal, Habit, HabitLog, EmotionLog],
  }) as DatabaseInstance;

  return database;
}
