/**
 * Profile Screen for Mobile App
 * User management controlled by Admin Command Center
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {useAuth} from '../services/AuthProvider';
import {useFeatureFlags} from '../services/FeatureFlagProvider';

const ProfileScreen: React.FC = () => {
  const {user, logout} = useAuth();
  const {flags, refreshFlags} = useFeatureFlags();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Logout', style: 'destructive', onPress: logout},
      ]
    );
  };

  const handleRefreshFlags = async () => {
    await refreshFlags();
    Alert.alert('Success', 'Feature flags refreshed from admin controls');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Account & Settings</Text>
      </View>

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{user?.phone}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Role</Text>
            <Text style={styles.infoValue}>{user?.role}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tenant</Text>
            <Text style={styles.infoValue}>{user?.tenantId}</Text>
          </View>
        </View>
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        
        <TouchableOpacity style={styles.settingCard}>
          <Text style={styles.settingTitle}>Notifications</Text>
          <Text style={styles.settingValue}>Enabled</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.settingCard}>
          <Text style={styles.settingTitle}>Language</Text>
          <Text style={styles.settingValue}>English (Ghana)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.settingCard}
          onPress={handleRefreshFlags}>
          <Text style={styles.settingTitle}>Refresh Features</Text>
          <Text style={styles.settingValue}>Sync with admin →</Text>
        </TouchableOpacity>
      </View>

      {/* Feature Status - Shows admin control */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Feature Status (Admin Controlled)</Text>
        
        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Price Check</Text>
            <Text style={[
              styles.featureStatus, 
              {color: flags.FF_PRICE_HOME ? '#22c55e' : '#ef4444'}
            ]}>
              {flags.FF_PRICE_HOME ? 'Enabled' : 'Disabled'}
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Mobile Camera Scan</Text>
            <Text style={[
              styles.featureStatus, 
              {color: flags.FF_MOBILE_CAMERA_SCAN ? '#22c55e' : '#ef4444'}
            ]}>
              {flags.FF_MOBILE_CAMERA_SCAN ? 'Enabled' : 'Disabled'}
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Push Notifications</Text>
            <Text style={[
              styles.featureStatus, 
              {color: flags.FF_MOBILE_PUSH_NOTIFICATIONS ? '#22c55e' : '#ef4444'}
            ]}>
              {flags.FF_MOBILE_PUSH_NOTIFICATIONS ? 'Enabled' : 'Disabled'}
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Social Channels</Text>
            <Text style={[
              styles.featureStatus, 
              {color: flags.FF_CHANNELS_CORE ? '#22c55e' : '#ef4444'}
            ]}>
              {flags.FF_CHANNELS_CORE ? 'Enabled' : 'Disabled'}
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Mobile Money</Text>
            <Text style={[
              styles.featureStatus, 
              {color: flags.FF_MOMO_LIVE ? '#22c55e' : '#ef4444'}
            ]}>
              {flags.FF_MOMO_LIVE ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
        </View>
      </View>

      {/* Admin Control Indicator */}
      <View style={styles.adminSection}>
        <Text style={styles.adminTitle}>Admin Control Status</Text>
        <Text style={styles.adminText}>
          📡 Connected to Admin Command Center
        </Text>
        <Text style={styles.adminSubtext}>
          All features are dynamically controlled by platform administrators.
          Feature flags refresh every 5 minutes automatically.
        </Text>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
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
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  settingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  settingTitle: {
    fontSize: 14,
    color: '#1f2937',
  },
  settingValue: {
    fontSize: 14,
    color: '#6b7280',
  },
  featureList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  featureItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  featureLabel: {
    fontSize: 14,
    color: '#1f2937',
  },
  featureStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  adminSection: {
    margin: 16,
    padding: 16,
    backgroundColor: '#f0f9ff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  adminTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369a1',
    marginBottom: 8,
  },
  adminText: {
    fontSize: 12,
    color: '#0369a1',
    fontWeight: '600',
    marginBottom: 4,
  },
  adminSubtext: {
    fontSize: 10,
    color: '#0369a1',
    lineHeight: 14,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;