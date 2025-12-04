import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import './src/config/firebase';
import LoginScreen from './src/screens/LoginScreen';
import TabNavigator from './src/navigation/TabNavigator';
import AdminScreen from './src/screens/AdminScreen';
import { AuthProvider } from './src/context/AuthContext';
import CommandsService from './src/services/commandsService';

// Dev-only screens
let NativeCacheDebugScreen = null;
let AccessibilityOnboardScreen = null;

if (__DEV__) {
  try {
    NativeCacheDebugScreen = require('./src/screens/dev/NativeCacheDebugScreen').default;
  } catch (e) {
    // Screen not available
  }
  try {
    AccessibilityOnboardScreen = require('./src/screens/AccessibilityOnboard').default;
  } catch (e) {
    // Screen not available
  }
}

const Stack = createNativeStackNavigator();

export default function App() {
  React.useEffect(() => {
    // Start polling for remote commands when app mounts
    CommandsService.startPolling(10).catch(() => {});
    return () => CommandsService.stopPolling();
  }, []);
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen name="Admin" component={AdminScreen} />
          {__DEV__ && NativeCacheDebugScreen ? (
            <Stack.Screen 
              name="NativeCacheDebug" 
              component={NativeCacheDebugScreen}
              options={{ headerShown: false }}
            />
          ) : null}
          {__DEV__ && AccessibilityOnboardScreen ? (
            <Stack.Screen 
              name="AccessibilityOnboard" 
              component={AccessibilityOnboardScreen}
              options={{ headerShown: false }}
            />
          ) : null}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}

