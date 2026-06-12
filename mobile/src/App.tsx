/**
 * Empawa Ghana Mobile App
 * Connects to same backend APIs as web application
 * Controlled by Admin Command Center
 */

import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {AuthProvider} from './services/AuthProvider';
import {ApiProvider} from './services/ApiProvider';
import {FeatureFlagProvider} from './services/FeatureFlagProvider';
import MainNavigator from './navigation/MainNavigator';
import PushNotificationService from './services/PushNotificationService';
import SandboxIndicator from './components/SandboxIndicator';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize push notifications
    PushNotificationService.initialize();
    
    // Check for feature flag updates
    // This connects to the same admin controls as web app
    console.log('📱 Empawa Mobile App initialized');
    console.log('🔗 Connected to admin-controlled backend APIs');
  }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <ApiProvider>
          <FeatureFlagProvider>
            <AuthProvider>
              <SandboxIndicator />
              <NavigationContainer>
                <MainNavigator />
              </NavigationContainer>
            </AuthProvider>
          </FeatureFlagProvider>
        </ApiProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;