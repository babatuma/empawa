/**
 * Sandbox Indicator for Mobile App
 * Shows environment status and prevents production account usage in sandbox
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useApi } from '../services/ApiProvider';

interface EnvironmentInfo {
  mode: 'production' | 'uat' | 'partner' | 'preview';
  sandboxId?: string;
  restrictions: {
    allowProductionAccounts: boolean;
    allowRealTransactions: boolean;
  };
}

const SandboxIndicator: React.FC = () => {
  const { apiRequest } = useApi();
  const [environmentInfo, setEnvironmentInfo] = useState<EnvironmentInfo | null>(null);

  useEffect(() => {
    checkEnvironment();
  }, []);

  const checkEnvironment = async () => {
    try {
      const response = await apiRequest('/mobile/environment-info');
      const data = await response.json();
      setEnvironmentInfo(data);

      // Alert users if they're in a sandbox
      if (data.mode !== 'production') {
        Alert.alert(
          'Sandbox Environment',
          `You're using the ${data.mode.toUpperCase()} testing environment. Real transactions and charges are disabled.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.warn('Failed to check environment:', error);
    }
  };

  if (!environmentInfo || environmentInfo.mode === 'production') {
    return null; // Don't show indicator in production
  }

  const getEnvironmentColor = (mode: string) => {
    switch (mode) {
      case 'uat': return '#3b82f6';
      case 'partner': return '#10b981';
      case 'preview': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const getEnvironmentLabel = (mode: string) => {
    switch (mode) {
      case 'uat': return 'UAT Testing';
      case 'partner': return 'Partner Sandbox';
      case 'preview': return 'Feature Preview';
      default: return 'Sandbox';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getEnvironmentColor(environmentInfo.mode) }]}>
      <View style={styles.content}>
        <Text style={styles.text}>
          🧪 {getEnvironmentLabel(environmentInfo.mode)}
        </Text>
        {environmentInfo.sandboxId && (
          <Text style={styles.subtext}>
            ID: {environmentInfo.sandboxId.slice(-8)}
          </Text>
        )}
      </View>
      
      <TouchableOpacity
        style={styles.infoButton}
        onPress={() => {
          Alert.alert(
            'Environment Info',
            `Environment: ${environmentInfo.mode.toUpperCase()}\n` +
            `Sandbox ID: ${environmentInfo.sandboxId || 'N/A'}\n` +
            `Real transactions: ${environmentInfo.restrictions.allowRealTransactions ? 'Enabled' : 'Disabled'}\n` +
            `Production accounts: ${environmentInfo.restrictions.allowProductionAccounts ? 'Allowed' : 'Blocked'}`,
            [{ text: 'OK' }]
          );
        }}
      >
        <Text style={styles.infoText}>ℹ️</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 6,
  },
  content: {
    flex: 1,
  },
  text: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  subtext: {
    color: '#ffffff',
    fontSize: 10,
    opacity: 0.8,
  },
  infoButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#ffffff',
  },
});

export default SandboxIndicator;