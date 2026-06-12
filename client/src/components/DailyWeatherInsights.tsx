import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  CloudRain, 
  Sun, 
  CloudSnow, 
  Zap, 
  Wind,
  Thermometer,
  Droplets,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

interface WeatherInsightsProps {
  location: string;
  compact?: boolean;
}

interface DailyInsights {
  weatherIntelligence: {
    city: string;
    current: {
      temperature: number;
      humidity: number;
      weatherDescription: string;
      precipitationProbability: number;
      isRainy: boolean;
      isHot: boolean;
      isDry: boolean;
    };
    priceImpactInsights: {
      transport: 'stable' | 'higher' | 'much_higher';
      freshProduce: 'stable' | 'limited' | 'scarce';
      recommendation: string;
      timing: string;
    };
  };
  shoppingRecommendations: string[];
  dailyTips: string[];
  timing: string;
}

export function DailyWeatherInsights({ location, compact = false }: WeatherInsightsProps) {
  const { data: insights, isLoading, error } = useQuery<DailyInsights>({
    queryKey: [`/api/fatima/daily-insights/${location}`],
    refetchInterval: 30 * 60 * 1000, // Refresh every 30 minutes
  });

  const getWeatherIcon = (description: string, isRainy: boolean, isHot: boolean) => {
    if (description.toLowerCase().includes('thunder')) return <Zap className="w-5 h-5 text-yellow-500" />;
    if (isRainy || description.toLowerCase().includes('rain')) return <CloudRain className="w-5 h-5 text-blue-500" />;
    if (description.toLowerCase().includes('cloud')) return <Cloud className="w-5 h-5 text-gray-500" />;
    if (isHot || description.toLowerCase().includes('clear')) return <Sun className="w-5 h-5 text-yellow-500" />;
    return <Cloud className="w-5 h-5 text-gray-400" />;
  };

  const getTransportStatus = (transport: string) => {
    switch (transport) {
      case 'much_higher':
        return { color: 'text-red-600 dark:text-red-400', icon: <TrendingUp className="w-4 h-4" />, label: 'Much Higher' };
      case 'higher':
        return { color: 'text-orange-600 dark:text-orange-400', icon: <TrendingUp className="w-4 h-4" />, label: 'Higher' };
      default:
        return { color: 'text-green-600 dark:text-green-400', icon: <CheckCircle className="w-4 h-4" />, label: 'Stable' };
    }
  };

  const getProduceStatus = (produce: string) => {
    switch (produce) {
      case 'scarce':
        return { color: 'text-red-600 dark:text-red-400', icon: <AlertTriangle className="w-4 h-4" />, label: 'Scarce' };
      case 'limited':
        return { color: 'text-orange-600 dark:text-orange-400', icon: <TrendingDown className="w-4 h-4" />, label: 'Limited' };
      default:
        return { color: 'text-green-600 dark:text-green-400', icon: <CheckCircle className="w-4 h-4" />, label: 'Stable' };
    }
  };

  if (isLoading) {
    return (
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Getting weather intelligence...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !insights) {
    return (
      <Card className="border-l-4 border-l-gray-500">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Weather data temporarily unavailable</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const weather = insights.weatherIntelligence.current;
  const impact = insights.weatherIntelligence.priceImpactInsights;
  const transportStatus = getTransportStatus(impact.transport);
  const produceStatus = getProduceStatus(impact.freshProduce);

  if (compact) {
    return (
      <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-950 dark:to-sky-950">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getWeatherIcon(weather.weatherDescription, weather.isRainy, weather.isHot)}
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{weather.temperature}°C • {location}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{impact.timing}</p>
              </div>
            </div>
            {(impact.transport !== 'stable' || impact.freshProduce !== 'stable') && (
              <Badge variant="outline" className="text-xs">
                <AlertTriangle className="w-3 h-3 mr-1" />
                Weather Alert
              </Badge>
            )}
          </div>
          {impact.recommendation !== 'Normal shopping conditions expected' && (
            <div className="mt-3 p-2 bg-white dark:bg-gray-800 rounded-md border">
              <p className="text-xs text-gray-700 dark:text-gray-300">{impact.recommendation}</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          {getWeatherIcon(weather.weatherDescription, weather.isRainy, weather.isHot)}
          Daily Shopping Intelligence
          <Badge variant="outline" className="ml-auto text-xs">
            {location}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Current Weather */}
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center gap-3">
            <Thermometer className="w-5 h-5 text-blue-500" />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{weather.temperature}°C</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{weather.weatherDescription}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Droplets className="w-4 h-4 text-blue-400" />
              <span className="text-gray-600 dark:text-gray-400">{weather.precipitationProbability}%</span>
            </div>
            <div className="flex items-center gap-1">
              <Wind className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">{weather.humidity}%</span>
            </div>
          </div>
        </div>

        {/* Price Impact Analysis */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 border rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <div className={transportStatus.color}>{transportStatus.icon}</div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">Transport</span>
            </div>
            <p className={`text-sm ${transportStatus.color}`}>{transportStatus.label}</p>
          </div>
          
          <div className="p-3 border rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <div className={produceStatus.color}>{produceStatus.icon}</div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">Fresh Produce</span>
            </div>
            <p className={`text-sm ${produceStatus.color}`}>{produceStatus.label}</p>
          </div>
        </div>

        {/* Main Recommendation */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-l-blue-500">
          <div className="flex items-start gap-2">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">Today's Recommendation</p>
              <p className="text-sm text-blue-800 dark:text-blue-200">{impact.recommendation}</p>
            </div>
          </div>
        </div>

        {/* Timing Advice */}
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
          <div>
            <p className="text-sm font-medium text-green-900 dark:text-green-100">Best Shopping Time</p>
            <p className="text-sm text-green-800 dark:text-green-200">{impact.timing}</p>
          </div>
        </div>

        {/* Smart Tips */}
        {insights.shoppingRecommendations.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">Smart Tips</p>
            {insights.shoppingRecommendations.slice(0, 2).map((tip, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        )}

      </CardContent>
    </Card>
  );
}