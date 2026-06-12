/**
 * Price Check Screen for Mobile App
 * Same functionality as web app's price check tool
 * Controlled by Admin Command Center
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {useApi} from '../services/ApiProvider';
import {useFeatureFlags} from '../services/FeatureFlagProvider';

interface PriceData {
  product: string;
  market: string;
  price: number;
  currency: string;
  timestamp: string;
  quality: number;
}

const PriceCheckScreen: React.FC = () => {
  const {apiRequest} = useApi();
  const {isEnabled} = useFeatureFlags();
  const [searchQuery, setSearchQuery] = useState('');
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const searchPrices = async (query: string) => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      // Use same API endpoint as web app
      const response = await apiRequest(`/pi/observations?commodity=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data.data) {
        setPriceData(data.data);
      }
    } catch (error) {
      console.error('Price search error:', error);
      Alert.alert('Error', 'Unable to fetch price data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    searchPrices(searchQuery);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Price Check</Text>
        <Text style={styles.subtitle}>Find the best prices in Ghana</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search for rice, tomatoes, etc..."
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        
        <TouchableOpacity 
          style={styles.searchButton} 
          onPress={handleSearch}
          disabled={isLoading}>
          <Text style={styles.searchButtonText}>
            {isLoading ? 'Searching...' : 'Search'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Camera Scan Button - Mobile specific feature */}
      {isEnabled('FF_MOBILE_CAMERA_SCAN') && (
        <TouchableOpacity style={styles.scanButton}>
          <Text style={styles.scanButtonText}>📷 Scan Product</Text>
        </TouchableOpacity>
      )}

      {/* Results */}
      <ScrollView style={styles.results}>
        {priceData.length > 0 ? (
          priceData.map((item, index) => (
            <View key={index} style={styles.priceCard}>
              <View style={styles.priceHeader}>
                <Text style={styles.productName}>{item.product}</Text>
                <Text style={styles.price}>
                  GHS {item.price.toFixed(2)}
                </Text>
              </View>
              
              <View style={styles.priceDetails}>
                <Text style={styles.market}>{item.market}</Text>
                <Text style={styles.timestamp}>
                  {new Date(item.timestamp).toLocaleDateString()}
                </Text>
              </View>
              
              {/* Quality indicator */}
              <View style={styles.qualityContainer}>
                <Text style={styles.qualityLabel}>Quality:</Text>
                <View style={[
                  styles.qualityBadge, 
                  {backgroundColor: item.quality > 80 ? '#22c55e' : '#fbbf24'}
                ]}>
                  <Text style={styles.qualityText}>{item.quality}%</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>Search for Products</Text>
            <Text style={styles.emptySubtitle}>
              Find the best prices across Ghana's markets
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Admin Control Indicator */}
      <View style={styles.adminIndicator}>
        <Text style={styles.adminText}>
          Data from Admin-controlled Price Intelligence System
        </Text>
      </View>
    </View>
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
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: '#22c55e',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  scanButton: {
    backgroundColor: '#3b82f6',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  scanButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  results: {
    flex: 1,
    padding: 16,
  },
  priceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  priceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  market: {
    fontSize: 14,
    color: '#6b7280',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
  },
  qualityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qualityLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginRight: 8,
  },
  qualityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  qualityText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  adminIndicator: {
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderTopWidth: 1,
    borderTopColor: '#bae6fd',
  },
  adminText: {
    fontSize: 10,
    color: '#0369a1',
    textAlign: 'center',
  },
});

export default PriceCheckScreen;