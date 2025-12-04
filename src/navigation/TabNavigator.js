import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import HeavyAppsScreen from '../screens/HeavyAppsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TweaksScreen from '../screens/TweaksScreen';
import AndroidOptimizer from '../services/optimizer/AndroidOptimizer';
import { TouchableOpacity } from 'react-native';
import TelaNoticias from '../screens/TelaNoticias';
import TelaComunidade from '../screens/TelaComunidade';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home' || route.name === 'Início') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'HeavyApps' || route.name === 'AppsPesados') {
            iconName = focused ? 'apps' : 'apps-outline';
          } else if (route.name === 'Settings' || route.name === 'Config') {
            iconName = focused ? 'settings' : 'settings-outline';
          } else if (route.name === 'Tweaks' || route.name === 'Ajustes') {
            iconName = focused ? 'options' : 'options-outline';
          } else if (route.name === 'Perfil' || route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Noticias') {
            iconName = focused ? 'newspaper' : 'newspaper-outline';
          } else if (route.name === 'Comunidade') {
            iconName = focused ? 'people' : 'people-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#9333EA',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.5)',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.1)',
          paddingBottom: 8,
          paddingTop: 8,
          height: 70,
          position: 'absolute',
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: 'Início',
        }}
      />
      <Tab.Screen 
        name="HeavyApps" 
        component={HeavyAppsScreen}
        options={{
          tabBarLabel: 'Apps Pesados',
        }}
      />
      <Tab.Screen
        name="Noticias"
        component={TelaNoticias}
        options={{ tabBarLabel: 'Notícias' }}
      />
      <Tab.Screen
        name="Comunidade"
        component={TelaComunidade}
        options={{ tabBarLabel: 'Comunidade' }}
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Configurações',
        }}
      />
      <Tab.Screen 
        name="Tweaks" 
        component={TweaksScreen}
        options={{
          tabBarLabel: 'Assistente',
          tabBarButton: (props) => {
            const handlePress = async (e) => {
              try {
                if (AndroidOptimizer && typeof AndroidOptimizer.openAssistant === 'function') {
                  AndroidOptimizer.openAssistant();
                } else {
                  // fallback: open accessibility settings
                  if (AndroidOptimizer && typeof AndroidOptimizer.openAccessibilitySettings === 'function') {
                    AndroidOptimizer.openAccessibilitySettings();
                  } else {
                    // Se não tiver native, navegar normalmente para a tela
                    if (props.onPress) {
                      props.onPress(e);
                    }
                  }
                }
              } catch (err) {
                // Se falhar, navegar normalmente
                if (props.onPress) {
                  props.onPress(e);
                }
              }
            };
            
            return (
              <TouchableOpacity
                {...props}
                onPress={handlePress}
              />
            );
          },
        }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
        }}
      />
    </Tab.Navigator>
  );
}

