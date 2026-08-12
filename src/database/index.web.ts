import { Database } from '@nozbe/watermelondb';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import { appDatabaseSchema } from './schema';
import { EmotionLog, Goal, Habit, HabitLog } from './models';

type DatabaseInstance = Database & {
  collections: {
    goals: any;
    habits: any;
    habit_logs: any;
    emotion_logs: any;
  };
};

export async function createDatabase(): Promise<DatabaseInstance> {
  const adapter = new LokiJSAdapter({
    dbName: 'happiness-manager-db',
    schema: appDatabaseSchema,
    useWebWorker: false,
    useIncrementalIndexedDB: false,
    onSetUpError: (error) => {
      console.error('WatermelonDB Loki setup error', error);
    },
  });

  const database = new Database({
    adapter,
    modelClasses: [Goal, Habit, HabitLog, EmotionLog],
  }) as DatabaseInstance;

  return database;
}
