# Empawa Ghana - Native Mobile Apps

React Native iOS and Android applications for Empawa Ghana's social commerce platform.

## 🏗️ Architecture

This React Native app connects to the same backend APIs as the web application, enabling unified admin control across all platforms.

### Key Features:
- **Unified API Integration**: Same backend endpoints as web app
- **Admin-Controlled Features**: Feature flags managed from Admin Command Center
- **Platform-Specific Targeting**: iOS/Android/Web features can be controlled separately
- **Real-time Configuration**: Remote config updates from admin without app updates
- **Emergency Controls**: Admin can disable features or trigger maintenance mode

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- React Native CLI
- Xcode (for iOS development)
- Android Studio (for Android development)

### Installation
```bash
cd mobile
npm install

# iOS setup
cd ios && pod install && cd ..

# Run on iOS
npm run ios

# Run on Android  
npm run android
```

## 📱 Platform Configuration

### iOS Setup
1. Open `ios/Empawa.xcworkspace` in Xcode
2. Configure signing & capabilities
3. Add required permissions in Info.plist
4. Configure Firebase for push notifications

### Android Setup  
1. Open `android` folder in Android Studio
2. Configure signing keys
3. Add permissions in AndroidManifest.xml
4. Configure Firebase for push notifications

## 🎛️ Admin Control Integration

The mobile apps are fully controlled by the Admin Command Center:

### Feature Flags
- `FF_PRICE_HOME`: Enable/disable price check functionality
- `FF_MOBILE_CAMERA_SCAN`: Mobile-specific QR scanning
- `FF_MOBILE_PUSH_NOTIFICATIONS`: Push notification control
- `FF_CHANNELS_CORE`: Social commerce channels
- `FF_MOMO_LIVE`: Mobile Money payments

### Remote Configuration
- API endpoints
- UI customization
- Regional settings
- Payment provider settings

### Emergency Controls
- Kill switches for specific features
- Forced app updates
- Maintenance mode
- Platform-specific rollbacks

## 🔄 Build & Deployment

### Development Builds
```bash
# Android development build
npm run build:android

# iOS development build  
npm run build:ios
```

### Production Builds
The Admin Command Center can trigger production builds for:
- Google Play Store (Android)
- Apple App Store (iOS)

## 📊 Analytics & Monitoring

All mobile app analytics feed into the same Admin Command Center dashboard:
- User engagement metrics
- Feature usage statistics
- Crash reporting
- Performance monitoring

## 🛡️ Security

- Same authentication system as web app
- Token-based API access
- Platform-specific security measures
- Admin-controlled permission management

## 🔗 Integration Points

### Shared with Web App:
- User authentication
- API endpoints
- Feature flag system
- Admin controls
- Database

### Mobile-Specific:
- Push notifications
- Camera/QR scanning
- Location services
- Native device features

## 📈 Scaling

The architecture supports:
- Multi-tenant deployments
- Regional customization
- A/B testing via feature flags
- Gradual feature rollouts
- Emergency rollbacks

## 🤝 Contributing

1. Follow existing React Native patterns
2. Ensure admin control compatibility
3. Test on both iOS and Android
4. Maintain API parity with web app

## 📞 Support

For technical support or admin control questions, contact the platform administrators.