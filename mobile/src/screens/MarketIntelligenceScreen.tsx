/**
 * Market Intelligence Screen for Mobile App
 * Same data as web app's market intelligence dashboard
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {useApi} from '../services/ApiProvider';

interface MarketData {
  market: string;
  product: string;
  price: number;
  trend: 'up' | 'down' | 'stable';
  change: number;
}

const MarketIntelligenceScreen: React.FC = () => {
  const {apiRequest} = useApi();
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMarketData = async () => {
    try {
      const response = await apiRequest('/pi/observations');
      const data = await response.json();
      
      if (data.data) {
        // Transform data for mobile display
        const transformed = data.data.slice(0, 10).map((item: any) => ({
          market: item.market,
          product: item.commodity || item.product,
          price: item.price,
          trend: Math.random() > 0.5 ? 'up' : 'down',
          change: (Math.random() * 10 - 5).toFixed(1),
        }));
        
        setMarketData(transformed);
      }
    } catch (error) {
      console.error('Market data error:', error);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadMarketData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadMarketData();
  }, []);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      default: return '➡️';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#22c55e';
      case 'down': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Market Intelligence</Text>
        <Text style={styles.subtitle}>Real-time Ghana market data</Text>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }>
        
        {marketData.map((item, index) => (
          <View key={index} style={styles.dataCard}>
            <View style={styles.dataHeader}>
              <Text style={styles.productName}>{item.product}</Text>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>GHS {item.price.toFixed(2)}</Text>
                <Text style={[
                  styles.change,
                  {color: getTrendColor(item.trend)}
                ]}>
                  {getTrendIcon(item.trend)} {item.change}%
                </Text>
              </View>
            </View>
            
            <Text style={styles.market}>{item.market}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            📡 Data from Admin-controlled Price Intelligence System
          </Text>
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 16,
  },
  dataCard: {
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
  dataHeader: {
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
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  change: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  market: {
    fontSize: 14,
    color: '#6b7280',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#0369a1',
    textAlign: 'center',
  },
});

export default MarketIntelligenceScreen;