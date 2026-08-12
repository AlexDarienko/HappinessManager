import { Database } from '@nozbe/watermelondb';

export async function seedInitialData(database: Database) {
  const habits = await database.get('habits').query().fetch();

  if (habits.length > 0) {
    return;
  }

  await database.write(async () => {
    await database.get('habits').create((habit: any) => {
      habit.title = 'Morning walk';
      habit.frequency = 'daily';
      habit.streak_count = 3;
      habit.created_at = Date.now();
    });

    await database.get('habits').create((habit: any) => {
      habit.title = 'Hydration';
      habit.frequency = 'daily';
      habit.streak_count = 5;
      habit.created_at = Date.now();
    });

    await database.get('goals').create((goal: any) => {
      goal.title = 'Complete one focused work block';
      goal.description = 'Spend a calm and uninterrupted 25-minute block on my priority task.';
      goal.timeframe = 'day';
      goal.is_completed = false;
      goal.created_at = Date.now();
    });

    await database.get('goals').create((goal: any) => {
      goal.title = 'Reduce stress by taking small breaks';
      goal.description = 'Take three calming pauses today and step away from screens.';
      goal.timeframe = 'week';
      goal.is_completed = false;
      goal.is_completed = false;
      goal.created_at = Date.now();
    });
  });
}
