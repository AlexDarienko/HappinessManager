import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Database } from '@nozbe/watermelondb';
import { Platform } from 'react-native';
import DashboardScreen from '../screens/DashboardScreen';
import GoalsScreen from '../screens/GoalsScreen';
import EmotionScreen from '../screens/EmotionScreen';
import BreathingExerciseScreen from '../screens/BreathingExerciseScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import GoalDetailScreen, { GoalDetailParams } from '../screens/GoalDetailScreen';
import HabitDetailScreen, { HabitDetailParams } from '../screens/HabitDetailScreen';
import { palette } from '../theme';

type TabParamList = {
  Focus: undefined;
  Goals: undefined;
  Mood: undefined;
  Reset: undefined;
  Insights: undefined;
};

type RootStackParamList = {
  MainTabs: undefined;
  GoalDetail: GoalDetailParams;
  HabitDetail: HabitDetailParams;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs({ database }: { database: Database }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.bgSoft,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 18 : 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.muted,
      }}
    >
      <Tab.Screen
        name="Focus"
        options={{ title: 'Focus' }}
      >
        {() => <DashboardScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Goals"
        options={{ title: 'Goals' }}
      >
        {() => <GoalsScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Mood"
        options={{ title: 'Mood' }}
      >
        {() => <EmotionScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Reset"
        options={{ title: 'Reset' }}
      >
        {() => <BreathingExerciseScreen />}
      </Tab.Screen>
      <Tab.Screen
        name="Insights"
        options={{ title: 'Insights' }}
      >
        {() => <AnalyticsScreen database={database} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function AppNavigator({ database }: { database: Database }) {
  const renderGoalDetail = (props: NativeStackScreenProps<RootStackParamList, 'GoalDetail'>) => (
    <GoalDetailScreen {...props} database={database} />
  );

  const renderHabitDetail = (props: NativeStackScreenProps<RootStackParamList, 'HabitDetail'>) => (
    <HabitDetailScreen {...props} database={database} />
  );

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs">
          {() => <MainTabs database={database} />}
        </Stack.Screen>
        <Stack.Screen name="GoalDetail" component={renderGoalDetail} />
        <Stack.Screen name="HabitDetail" component={renderHabitDetail} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
