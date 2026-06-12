/**
 * Home Screen for Empawa Mobile App
 * Dashboard controlled by Admin Command Center feature flags
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {useAuth} from '../services/AuthProvider';
import {useFeatureFlags} from '../services/FeatureFlagProvider';
import {useApi} from '../services/ApiProvider';

interface DashboardData {
  priceChecksThisMonth: number;
  marketTrends: any[];
  communityStats: any;
  notifications: any[];
}

const HomeScreen: React.FC = () => {
  const {user} = useAuth();
  const {isEnabled} = useFeatureFlags();
  const {apiRequest} = useApi();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboardData = async () => {
    try {
      // Fetch dashboard data from same backend as web app
      const response = await apiRequest('/fatima/smart-dashboard/' + user?.id);
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      }>
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back!</Text>
        <Text style={styles.username}>{user?.phone}</Text>
      </View>

      {/* Quick Stats - Controlled by Admin */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {dashboardData?.priceChecksThisMonth || 0}
          </Text>
          <Text style={styles.statLabel}>Price Checks</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>24</Text>
          <Text style={styles.statLabel}>Markets</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>156</Text>
          <Text style={styles.statLabel}>Products</Text>
        </View>
      </View>

      {/* Quick Actions - Feature flag controlled */}
      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <View style={styles.actionGrid}>
          {/* Price Check - Admin controlled */}
          {isEnabled('FF_PRICE_HOME') && (
            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>💰</Text>
              <Text style={styles.actionTitle}>Check Prices</Text>
              <Text style={styles.actionSubtitle}>Find best deals</Text>
            </TouchableOpacity>
          )}
          
          {/* Mobile Camera Scan - Mobile specific feature */}
          {isEnabled('FF_MOBILE_CAMERA_SCAN') && (
            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>📱</Text>
              <Text style={styles.actionTitle}>Scan QR</Text>
              <Text style={styles.actionSubtitle}>Quick scan</Text>
            </TouchableOpacity>
          )}
          
          {/* Market Intelligence */}
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionTitle}>Intelligence</Text>
            <Text style={styles.actionSubtitle}>Market data</Text>
          </TouchableOpacity>
          
          {/* Channels - Social Commerce */}
          {isEnabled('FF_CHANNELS_CORE') && (
            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>📢</Text>
              <Text style={styles.actionTitle}>Channels</Text>
              <Text style={styles.actionSubtitle}>Social commerce</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.activityContainer}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        
        <View style={styles.activityCard}>
          <Text style={styles.activityTitle}>Price Check: Gari</Text>
          <Text style={styles.activitySubtitle}>Makola Market • 2 hours ago</Text>
        </View>
        
        <View style={styles.activityCard}>
          <Text style={styles.activityTitle}>Market Alert</Text>
          <Text style={styles.activitySubtitle}>Tomato prices increased • 1 day ago</Text>
        </View>
      </View>

      {/* Admin Control Indicator */}
      <View style={styles.adminIndicator}>
        <Text style={styles.adminText}>
          📡 Connected to Admin Command Center
        </Text>
        <Text style={styles.adminSubtext}>
          Features dynamically controlled by platform admin
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 16,
    color: '#6b7280',
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 24,
    paddingBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  actionsContainer: {
    padding: 24,
    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 2,
  },
  activityContainer: {
    padding: 24,
    paddingTop: 12,
  },
  activityCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  activitySubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  adminIndicator: {
    margin: 24,
    padding: 16,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  adminText: {
    fontSize: 12,
    color: '#0369a1',
    fontWeight: '600',
    textAlign: 'center',
  },
  adminSubtext: {
    fontSize: 10,
    color: '#0369a1',
    textAlign: 'center',
    marginTop: 2,
  },
});

export default HomeScreen;