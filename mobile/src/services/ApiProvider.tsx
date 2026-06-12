/**
 * API Provider for React Native
 * Connects to same backend APIs as web application
 * Enables unified admin control across platforms
 */

import React, {createContext, useContext, ReactNode} from 'react';
import axios, {AxiosInstance} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {getApiConfig} from '../config/AppConfig';

// Use centralized API configuration
const apiConfig = getApiConfig();
const API_BASE_URL = apiConfig.BASE_URL;

interface ApiContextType {
  api: AxiosInstance;
  apiRequest: (endpoint: string, options?: any) => Promise<any>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const useApi = (): ApiContextType => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};

interface ApiProviderProps {
  children: ReactNode;
}

export const ApiProvider: React.FC<ApiProviderProps> = ({children}) => {
  // Create axios instance with same configuration as web app
  const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Empawa-Mobile/1.0.0',
      'X-Platform': 'mobile',
    },
  });

  // Add authentication interceptor
  api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle authentication errors
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        // Clear stored auth and redirect to login
        await AsyncStorage.removeItem('auth-token');
        // Trigger auth state update
      }
      return Promise.reject(error);
    },
  );

  // Unified API request function (matches web app pattern)
  const apiRequest = async (endpoint: string, options: any = {}) => {
    try {
      const {method = 'GET', body, ...axiosOptions} = options;
      
      const response = await api({
        url: endpoint,
        method,
        data: body,
        ...axiosOptions,
      });
      
      return {
        json: () => Promise.resolve(response.data),
        ok: response.status >= 200 && response.status < 300,
        status: response.status,
      };
    } catch (error: any) {
      console.error('API Request Error:', error.response?.data || error.message);
      throw error;
    }
  };

  return (
    <ApiContext.Provider value={{api, apiRequest}}>
      {children}
    </ApiContext.Provider>
  );
};