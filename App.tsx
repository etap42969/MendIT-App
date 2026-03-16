import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View, StatusBar } from 'react-native';
import RootNavigator from './src/navigation';
import { loadUser } from './src/services/storage';
import { colors } from './src/theme/theme';
import { User } from './src/types';
import { UserProvider } from './src/context/UserContext';

export default function App() {
  const [initialRoute, setInitialRoute] = useState<'Login' | 'Main' | null>(null);
  const [savedUser, setSavedUser] = useState<User | null>(null);

  useEffect(() => {
    loadUser().then(user => {
      setSavedUser(user);
      setInitialRoute(user ? 'Main' : 'Login');
    });
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <UserProvider>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
        <NavigationContainer>
          <RootNavigator initialRoute={initialRoute} savedUser={savedUser} />
        </NavigationContainer>
      </SafeAreaProvider>
    </UserProvider>
  );
}
