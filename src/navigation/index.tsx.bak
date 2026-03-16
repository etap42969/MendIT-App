import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet } from 'react-native';
import { RootStackParamList, MainTabParamList, User } from '../types';
import { useUserContext } from '../context/UserContext';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import FavoritosScreen from '../screens/FavoritosScreen';
import ContaScreen from '../screens/ContaScreen';
import VideoDetailScreen from '../screens/VideoDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <View style={s.tabIconWrap}>
      <Text style={[s.tabIcon, { opacity: focused ? 1 : 0.3 }]}>{icon}</Text>
    </View>
  );
}

function MainTabs({ route }: any) {
  const user: User = route.params?.user;
  const { themeColors: c } = useUserContext();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.border,
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 14,
          paddingTop: 8,
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: s.tabLabel,
        tabBarActiveTintColor: '#FFD166',
        tabBarInactiveTintColor: c.textFaint,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        initialParams={{ user }}
        options={{
          tabBarLabel: 'Início',
          tabBarIcon: ({ focused }) => <TabIcon icon="⌂" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Favoritos"
        component={FavoritosScreen}
        initialParams={{ user }}
        options={{
          tabBarLabel: 'Favoritos',
          tabBarIcon: ({ focused }) => <TabIcon icon="⭐" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Conta"
        component={ContaScreen}
        initialParams={{ user }}
        options={{
          tabBarLabel: 'Conta',
          tabBarIcon: ({ focused }) => <TabIcon icon="◎" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

interface RootNavigatorProps {
  initialRoute: 'Login' | 'Main';
  savedUser: any | null;
}

export default function RootNavigator({ initialRoute, savedUser }: RootNavigatorProps) {
  const { themeColors: c } = useUserContext();

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen
        name="Main"
        component={MainTabs}
        initialParams={savedUser ? { user: savedUser } : undefined}
      />
      <Stack.Screen name="VideoDetail" component={VideoDetailScreen} />
    </Stack.Navigator>
  );
}

const s = StyleSheet.create({
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  tabIconWrap: {
    alignItems: 'center',
    gap: 3,
  },
  tabIcon: {
    fontSize: 22,
  },
});
