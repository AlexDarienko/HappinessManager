import 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { DatabaseProvider, useDatabase } from './src/context/DatabaseContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { palette } from './src/theme';

function AppContent() {
  const database = useDatabase();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (database) {
      setReady(true);
    }
  }, [database]);

  if (!ready || !database) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={palette.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator database={database} />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LanguageProvider><DatabaseProvider><AppContent /></DatabaseProvider></LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
