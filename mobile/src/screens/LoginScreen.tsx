/**
 * Login Screen for Empawa Mobile App
 * Uses same authentication as web application
 * Controlled by Admin Command Center user management
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useAuth} from '../services/AuthProvider';

const LoginScreen: React.FC = () => {
  const {login} = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordLogin, setShowPasswordLogin] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(phone, password, otp);
      
      if (success) {
        console.log('📱 Mobile login successful');
      } else {
        Alert.alert('Login Failed', 'Please check your credentials and try again');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const prefillAdminCredentials = () => {
    // Only available in development builds for testing
    if (__DEV__) {
      setPhone('+233999999999');
      setPassword('admin123');
      setShowPasswordLogin(true);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to Empawa</Text>
        <Text style={styles.subtitle}>Ghana's Smart Shopping Assistant</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+233 XX XXX XXXX"
          keyboardType="phone-pad"
          autoCapitalize="none"
        />

        {showPasswordLogin && (
          <>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secureTextEntry
            />
          </>
        )}

        {showOtpInput && (
          <>
            <Text style={styles.label}>Verification Code</Text>
            <TextInput
              style={styles.input}
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter 6-digit code"
              keyboardType="numeric"
              maxLength={6}
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={isLoading}>
          <Text style={styles.loginButtonText}>
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        {!showPasswordLogin && (
          <TouchableOpacity
            style={styles.otpButton}
            onPress={() => setShowOtpInput(true)}>
            <Text style={styles.otpButtonText}>Login with OTP</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.passwordToggle}
          onPress={() => setShowPasswordLogin(!showPasswordLogin)}>
          <Text style={styles.passwordToggleText}>
            {showPasswordLogin ? 'Use OTP Instead' : 'Use Password'}
          </Text>
        </TouchableOpacity>

        {/* Admin quick login for testing - DEV ONLY */}
        {__DEV__ && (
          <TouchableOpacity
            style={styles.adminButton}
            onPress={prefillAdminCredentials}>
            <Text style={styles.adminButtonText}>🛡️ Admin Login (Dev Only)</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.footer}>
        Powered by Admin Command Center
      </Text>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 24,
  },
  header: {
    marginTop: 80,
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  loginButton: {
    backgroundColor: '#22c55e',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  otpButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  otpButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  passwordToggle: {
    marginTop: 16,
    alignItems: 'center',
  },
  passwordToggleText: {
    color: '#6b7280',
    fontSize: 14,
  },
  adminButton: {
    backgroundColor: '#fbbf24',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 24,
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  adminButtonText: {
    color: '#92400e',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 12,
    marginBottom: 20,
  },
});

export default LoginScreen;