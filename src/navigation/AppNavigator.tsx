import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Database } from '@nozbe/watermelondb';
import { Platform } from 'react-native';
import DashboardScreen from '../screens/DashboardScreen';
import GoalsScreen from '../screens/GoalsScreen';
import EmotionScreen from '../screens/EmotionScreen';
import ExercisesScreen from '../screens/ExercisesScreen';
import Breathing478Screen from '../screens/Breathing478Screen';
import BoxBreathingScreen from '../screens/BoxBreathingScreen';
import Grounding54321Screen from '../screens/Grounding54321Screen';
import ProfileScreen from '../screens/ProfileScreen';
import GoalDetailScreen, { GoalDetailParams } from '../screens/GoalDetailScreen';
import HabitDetailScreen, { HabitDetailParams } from '../screens/HabitDetailScreen';
import { palette } from '../theme';
import { useLanguage } from '../context/LanguageContext';

type TabParamList = {
  Focus: undefined;
  Goals: undefined;
  Mood: undefined;
  Exercises: undefined;
  Profile: undefined;
};

type RootStackParamList = {
  MainTabs: undefined;
  GoalDetail: GoalDetailParams;
  HabitDetail: HabitDetailParams;
  Breathing478: undefined;
  BoxBreathing: undefined;
  Grounding54321: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs({ database, navigation }: { database: Database; navigation: NativeStackNavigationProp<RootStackParamList> }) {
  const { t } = useLanguage();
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
        options={{
          title: t('focus'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'locate' : 'locate-outline'} color={color} size={size} />
          ),
        }}
      >
        {() => <DashboardScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Goals"
        options={{
          title: t('goals'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'flag' : 'flag-outline'} color={color} size={size} />
          ),
        }}
      >
        {() => <GoalsScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Mood"
        options={{
          title: t('mood'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'happy' : 'happy-outline'} color={color} size={size} />
          ),
        }}
      >
        {() => <EmotionScreen database={database} />}
      </Tab.Screen>
      <Tab.Screen
        name="Exercises"
        options={{
          title: t('exercises'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'leaf' : 'leaf-outline'} color={color} size={size} />
          ),
        }}
      >
        {() => (
          <ExercisesScreen
            onOpenBreathing478={() => navigation.navigate('Breathing478')}
            onOpenBoxBreathing={() => navigation.navigate('BoxBreathing')}
            onOpenGrounding54321={() => navigation.navigate('Grounding54321')}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Profile"
        options={{
          title: t('profile'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} color={color} size={size} />
          ),
        }}
      >
        {() => <ProfileScreen />}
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
          {({ navigation }) => <MainTabs database={database} navigation={navigation} />}
        </Stack.Screen>
        <Stack.Screen name="GoalDetail" component={renderGoalDetail} />
        <Stack.Screen name="HabitDetail" component={renderHabitDetail} />
        <Stack.Screen name="Breathing478" component={Breathing478Screen} />
        <Stack.Screen name="BoxBreathing" component={BoxBreathingScreen} />
        <Stack.Screen name="Grounding54321" component={Grounding54321Screen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
