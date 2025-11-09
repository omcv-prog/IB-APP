import { Tabs } from 'expo-router';
import {
  House,
  MapTrifold,
  Target,
  Cards,
  Question,
  UserCircle,
} from 'phosphor-react-native';

const tabIcons = {
  home: House,
  roadmap: MapTrifold,
  practice: Target,
  flashcards: Cards,
  qbank: Question,
  profile: UserCircle,
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const Icon = tabIcons[route.name as keyof typeof tabIcons];
        return {
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: '#2a9d8f',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 0,
            height: 72,
            paddingBottom: 12,
          },
          tabBarIcon: ({ color, focused }) =>
            Icon ? <Icon size={24} weight={focused ? 'fill' : 'regular'} color={color} /> : null,
        };
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="roadmap" options={{ title: 'Roadmap' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice' }} />
      <Tabs.Screen name="flashcards" options={{ title: 'Flashcards' }} />
      <Tabs.Screen name="qbank" options={{ title: 'Q-Bank' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
