/**
 * Splash Screen for Empawa Mobile App
 * Shows while connecting to admin-controlled backend
 */

import React, {useEffect} from 'react';
import {View, Text, StyleSheet, Image, ActivityIndicator} from 'react-native';

const SplashScreen: React.FC = () => {
  useEffect(() => {
    console.log('📱 Empawa Splash Screen - Connecting to backend...');
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Empawa Logo */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>EMPAWA</Text>
          <Text style={styles.tagline}>Ghana's Smart Shopping Assistant</Text>
        </View>
        
        <ActivityIndicator size="large" color="#22c55e" style={styles.loader} />
        
        <Text style={styles.status}>Connecting to platform...</Text>
      </View>
      
      <Text style={styles.footer}>Powered by Admin Command Center</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#22c55e',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  loader: {
    marginBottom: 20,
  },
  status: {
    fontSize: 14,
    color: '#6b7280',
  },
  footer: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 40,
  },
});

export default SplashScreen;