/**
 * Main Navigator for Empawa Mobile App
 * Routes controlled by Admin Command Center feature flags
 */

import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

// Import screens (will create these next)
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import PriceCheckScreen from '../screens/PriceCheckScreen';
import MarketIntelligenceScreen from '../screens/MarketIntelligenceScreen';
import ProfileScreen from '../screens/ProfileScreen';

import {useAuth} from '../services/AuthProvider';
import {useFeatureFlags} from '../services/FeatureFlagProvider';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main Tab Navigator (for authenticated users)
const MainTabs: React.FC = () => {
  const {isEnabled} = useFeatureFlags();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#22c55e',
        tabBarInactiveTintColor: '#6b7280',
      }}>
      
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          // tabBarIcon: ({color}) => <HomeIcon color={color} />,
        }}
      />
      
      {/* Price Check - Admin can control visibility */}
      {isEnabled('FF_PRICE_HOME') && (
        <Tab.Screen
          name="PriceCheck"
          component={PriceCheckScreen}
          options={{
            tabBarLabel: 'Prices',
            // tabBarIcon: ({color}) => <PriceIcon color={color} />,
          }}
        />
      )}
      
      {/* Market Intelligence - Can be controlled by admin */}
      <Tab.Screen
        name="Intelligence"
        component={MarketIntelligenceScreen}
        options={{
          tabBarLabel: 'Intelligence',
          // tabBarIcon: ({color}) => <ChartIcon color={color} />,
        }}
      />
      
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          // tabBarIcon: ({color}) => <ProfileIcon color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

// Main Stack Navigator
const MainNavigator: React.FC = () => {
  const {isAuthenticated, isLoading} = useAuth();

  if (isLoading) {
    return (
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Splash" component={SplashScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {isAuthenticated ? (
        <Stack.Screen name="MainTabs" component={MainTabs} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};

export default MainNavigator;