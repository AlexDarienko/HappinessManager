import { createContext, useContext, useEffect, useState } from 'react';
import { Database } from '@nozbe/watermelondb';
import { createDatabase } from '../database';
import { seedInitialData } from '../services/seedData';

type DatabaseContextValue = Database | null;

const DatabaseContext = createContext<DatabaseContextValue>(null);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [database, setDatabase] = useState<Database | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const createdDatabase = await createDatabase();
        await seedInitialData(createdDatabase);

        if (isMounted) {
          setDatabase(createdDatabase);
        }
      } catch (error) {
        console.error('Failed to initialize local database', error);
      }
    }

    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  return <DatabaseContext.Provider value={database}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): Database | null {
  return useContext(DatabaseContext);
}
