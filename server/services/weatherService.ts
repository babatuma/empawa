import fetch from 'node-fetch';

// Ghana major cities coordinates
const GHANA_CITIES = {
  'Accra': { lat: 5.6037, lon: -0.1870 },
  'Kumasi': { lat: 6.6885, lon: -1.6244 },
  'Tamale': { lat: 9.4008, lon: -0.8393 },
  'Cape Coast': { lat: 5.1053, lon: -1.2466 },
  'Ho': { lat: 6.6111, lon: 0.4667 },
  'Tema': { lat: 5.6698, lon: -0.0166 },
  'Takoradi': { lat: 4.8845, lon: -1.7554 },
  'Sunyani': { lat: 7.3392, lon: -2.3265 }
} as const;

export interface WeatherData {
  city: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  weatherDescription: string;
  precipitationProbability: number;
  uvIndex: number;
  isRainy: boolean;
  isDry: boolean;
  isHot: boolean;
  timestamp: string;
}

export interface WeatherForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  precipitationProbability: number;
  weatherCode: number;
  weatherDescription: string;
}

export interface MarketWeatherIntelligence {
  city: string;
  current: WeatherData;
  forecast: WeatherForecast[];
  priceImpactInsights: {
    transport: 'stable' | 'higher' | 'much_higher';
    freshProduce: 'stable' | 'limited' | 'scarce';
    recommendation: string;
    timing: string;
  };
}

class WeatherService {
  private getWeatherDescription(code: number): string {
    // WMO Weather interpretation codes
    const weatherCodes: { [key: number]: string } = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Light freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow fall',
      73: 'Moderate snow fall',
      75: 'Heavy snow fall',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail'
    };
    return weatherCodes[code] || 'Unknown';
  }

  private generatePriceImpactInsights(weather: WeatherData, forecast: WeatherForecast[]): MarketWeatherIntelligence['priceImpactInsights'] {
    const isRainyToday = weather.isRainy || weather.precipitationProbability > 60;
    const isRainyTomorrow = forecast[0]?.precipitationProbability > 60;
    const isHotToday = weather.isHot;
    
    // Transport impact logic
    let transport: 'stable' | 'higher' | 'much_higher' = 'stable';
    if (isRainyToday && weather.precipitationProbability > 80) {
      transport = 'much_higher';
    } else if (isRainyToday) {
      transport = 'higher';
    }

    // Fresh produce impact
    let freshProduce: 'stable' | 'limited' | 'scarce' = 'stable';
    if (isRainyToday && weather.precipitationProbability > 70) {
      freshProduce = 'limited';
    } else if (isRainyToday && isRainyTomorrow) {
      freshProduce = 'scarce';
    }

    // Generate contextual recommendations
    let recommendation = 'Normal shopping conditions expected';
    let timing = 'Any time today';

    if (transport === 'much_higher') {
      recommendation = 'Heavy rain expected - transport costs will rise significantly';
      timing = 'Shop early morning before rain intensifies';
    } else if (transport === 'higher') {
      recommendation = 'Rain expected - transport costs may increase';
      timing = 'Consider shopping before afternoon rain';
    } else if (isHotToday && weather.temperature > 32) {
      recommendation = 'Very hot weather - fresh produce quality may decline quickly';
      timing = 'Shop early morning for freshest produce';
    } else if (weather.isDry && weather.humidity < 30) {
      recommendation = 'Dry harmattan conditions - northern goods may be pricier';
      timing = 'Good conditions for bulk purchases';
    }

    return {
      transport,
      freshProduce,
      recommendation,
      timing
    };
  }

  async getCurrentWeather(cityName: string): Promise<WeatherData> {
    const city = GHANA_CITIES[cityName as keyof typeof GHANA_CITIES];
    if (!city) {
      throw new Error(`Weather data not available for ${cityName}`);
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,uv_index&timezone=GMT&forecast_days=1`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json() as any;
      const current = data.current_weather;
      const hourly = data.hourly;
      
      // Get current hour data
      const currentHour = new Date().getHours();
      const humidity = hourly.relativehumidity_2m[currentHour] || 60;
      const precipitationProb = hourly.precipitation_probability[currentHour] || 0;
      const uvIndex = hourly.uv_index[currentHour] || 0;

      const weatherData: WeatherData = {
        city: cityName,
        temperature: Math.round(current.temperature),
        humidity: Math.round(humidity),
        windSpeed: Math.round(current.windspeed),
        weatherCode: current.weathercode,
        weatherDescription: this.getWeatherDescription(current.weathercode),
        precipitationProbability: Math.round(precipitationProb),
        uvIndex: Math.round(uvIndex),
        isRainy: current.weathercode >= 51 && current.weathercode <= 82,
        isDry: humidity < 40 && precipitationProb < 20,
        isHot: current.temperature > 30,
        timestamp: new Date().toISOString()
      };

      return weatherData;
    } catch (error) {
      console.error(`Error fetching weather for ${cityName}:`, error);
      // Return fallback data
      return {
        city: cityName,
        temperature: 28,
        humidity: 65,
        windSpeed: 10,
        weatherCode: 1,
        weatherDescription: 'Weather data unavailable',
        precipitationProbability: 0,
        uvIndex: 5,
        isRainy: false,
        isDry: false,
        isHot: false,
        timestamp: new Date().toISOString()
      };
    }
  }

  async getWeatherForecast(cityName: string, days: number = 3): Promise<WeatherForecast[]> {
    const city = GHANA_CITIES[cityName as keyof typeof GHANA_CITIES];
    if (!city) {
      throw new Error(`Weather forecast not available for ${cityName}`);
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=GMT&forecast_days=${days}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json() as any;
      const daily = data.daily;

      const forecast: WeatherForecast[] = [];
      for (let i = 0; i < days && i < daily.time.length; i++) {
        forecast.push({
          date: daily.time[i],
          maxTemp: Math.round(daily.temperature_2m_max[i]),
          minTemp: Math.round(daily.temperature_2m_min[i]),
          precipitationProbability: Math.round(daily.precipitation_probability_max[i] || 0),
          weatherCode: daily.weathercode[i],
          weatherDescription: this.getWeatherDescription(daily.weathercode[i])
        });
      }

      return forecast;
    } catch (error) {
      console.error(`Error fetching forecast for ${cityName}:`, error);
      return [];
    }
  }

  async getMarketWeatherIntelligence(cityName: string): Promise<MarketWeatherIntelligence> {
    try {
      const [current, forecast] = await Promise.all([
        this.getCurrentWeather(cityName),
        this.getWeatherForecast(cityName, 3)
      ]);

      const priceImpactInsights = this.generatePriceImpactInsights(current, forecast);

      return {
        city: cityName,
        current,
        forecast,
        priceImpactInsights
      };
    } catch (error) {
      console.error(`Error generating market weather intelligence for ${cityName}:`, error);
      throw error;
    }
  }

  // Get weather for all major Ghana cities
  async getAllGhanaCitiesWeather(): Promise<WeatherData[]> {
    const cities = Object.keys(GHANA_CITIES);
    const weatherPromises = cities.map(city => this.getCurrentWeather(city));
    
    try {
      const weatherData = await Promise.all(weatherPromises);
      return weatherData;
    } catch (error) {
      console.error('Error fetching weather for all Ghana cities:', error);
      return [];
    }
  }

  // Get weather-based shopping recommendations
  generateShoppingRecommendations(weather: WeatherData): string[] {
    const recommendations: string[] = [];

    if (weather.isRainy) {
      recommendations.push('🌧️ Rain expected - shop early to avoid transport delays');
      recommendations.push('🥬 Fresh produce may be limited due to weather');
      if (weather.precipitationProbability > 70) {
        recommendations.push('⚡ Heavy rain likely - consider stocking up today');
      }
    }

    if (weather.isHot) {
      recommendations.push('🌡️ Very hot today - buy fresh items early morning');
      recommendations.push('🧊 Cold drinks and ice will be in high demand');
    }

    if (weather.isDry) {
      recommendations.push('🌪️ Dry harmattan winds - goods from north may cost more');
      recommendations.push('💧 Stay hydrated - water prices may rise slightly');
    }

    if (weather.uvIndex > 8) {
      recommendations.push('☀️ High UV index - sellers may close midday');
    }

    if (recommendations.length === 0) {
      recommendations.push('🌤️ Good weather for shopping - normal prices expected');
    }

    return recommendations;
  }
}

export const weatherService = new WeatherService();