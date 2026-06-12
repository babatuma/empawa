#!/usr/bin/env node

/**
 * Empawa Mobile App Release Build Script
 * Automated build pipeline for App Store submissions
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Build configuration
const BUILD_CONFIG = {
  IOS_SCHEME: 'Empawa',
  IOS_WORKSPACE: 'ios/Empawa.xcworkspace',
  ANDROID_TASK: 'assembleRelease',
  OUTPUT_DIR: 'dist',
  
  // Admin Command Center Integration
  ADMIN_API: process.env.ADMIN_API_URL || 'https://84936735-220f-468d-8d9e-cd2643ef38f7-00-1y4umnwm5sgpj.worf.replit.dev/api',
  BUILD_NOTIFICATION_ENDPOINT: '/admin/mobile-app/build-notifications'
};

class MobileBuildPipeline {
  constructor() {
    this.buildId = `build_${Date.now()}`;
    this.platform = process.argv[2] || 'both'; // ios, android, both
    this.buildType = process.argv[3] || 'release'; // debug, release
    
    console.log(`🚀 Starting Empawa Mobile Build Pipeline`);
    console.log(`📱 Platform: ${this.platform}`);
    console.log(`🔨 Build Type: ${this.buildType}`);
    console.log(`🆔 Build ID: ${this.buildId}`);
  }

  async run() {
    try {
      await this.notifyBuildStart();
      await this.prepareBuild();
      
      if (this.platform === 'ios' || this.platform === 'both') {
        await this.buildIOS();
      }
      
      if (this.platform === 'android' || this.platform === 'both') {
        await this.buildAndroid();
      }
      
      await this.notifyBuildComplete();
      console.log(`✅ Build pipeline completed successfully!`);
      
    } catch (error) {
      console.error(`❌ Build pipeline failed:`, error.message);
      await this.notifyBuildFailed(error);
      process.exit(1);
    }
  }

  async prepareBuild() {
    console.log(`📋 Preparing build environment...`);
    
    // Create output directory
    if (!fs.existsSync(BUILD_CONFIG.OUTPUT_DIR)) {
      fs.mkdirSync(BUILD_CONFIG.OUTPUT_DIR, { recursive: true });
    }
    
    // Install dependencies
    console.log(`📦 Installing dependencies...`);
    execSync('npm ci', { stdio: 'inherit' });
    
    // Fetch latest feature flags from Admin Command Center
    await this.fetchLatestConfig();
    
    console.log(`✅ Build environment prepared`);
  }

  async fetchLatestConfig() {
    console.log(`🔗 Fetching latest config from Admin Command Center...`);
    
    try {
      const response = await fetch(`${BUILD_CONFIG.ADMIN_API}/admin/mobile-app/build-config`);
      const config = await response.json();
      
      // Write build-time configuration
      fs.writeFileSync(
        path.join(__dirname, '../src/config/BuildConfig.json'),
        JSON.stringify(config, null, 2)
      );
      
      console.log(`✅ Latest config fetched and applied`);
    } catch (error) {
      console.warn(`⚠️ Failed to fetch latest config, using defaults:`, error.message);
    }
  }

  async buildIOS() {
    console.log(`🍎 Building iOS app...`);
    
    try {
      // Install iOS dependencies
      execSync('cd ios && pod install', { stdio: 'inherit' });
      
      // Build iOS app
      const buildCommand = this.buildType === 'release'
        ? `cd ios && xcodebuild -workspace ${BUILD_CONFIG.IOS_WORKSPACE} -scheme ${BUILD_CONFIG.IOS_SCHEME} -configuration Release archive -archivePath ${path.join('..', BUILD_CONFIG.OUTPUT_DIR, 'Empawa.xcarchive')}`
        : `cd ios && xcodebuild -workspace ${BUILD_CONFIG.IOS_WORKSPACE} -scheme ${BUILD_CONFIG.IOS_SCHEME} -configuration Debug -sdk iphonesimulator build`;
      
      execSync(buildCommand, { stdio: 'inherit' });
      
      if (this.buildType === 'release') {
        // Export IPA for App Store
        const exportCommand = `cd ios && xcodebuild -exportArchive -archivePath ${path.join('..', BUILD_CONFIG.OUTPUT_DIR, 'Empawa.xcarchive')} -exportPath ${path.join('..', BUILD_CONFIG.OUTPUT_DIR, 'ios')} -exportOptionsPlist ExportOptions.plist`;
        execSync(exportCommand, { stdio: 'inherit' });
      }
      
      console.log(`✅ iOS build completed`);
    } catch (error) {
      throw new Error(`iOS build failed: ${error.message}`);
    }
  }

  async buildAndroid() {
    console.log(`🤖 Building Android app...`);
    
    try {
      // Build Android app
      const buildCommand = this.buildType === 'release'
        ? `cd android && ./gradlew ${BUILD_CONFIG.ANDROID_TASK}`
        : `cd android && ./gradlew assembleDebug`;
      
      execSync(buildCommand, { stdio: 'inherit' });
      
      // Copy APK to output directory
      const apkSource = this.buildType === 'release'
        ? 'android/app/build/outputs/apk/release/app-release.apk'
        : 'android/app/build/outputs/apk/debug/app-debug.apk';
      
      const apkDest = path.join(BUILD_CONFIG.OUTPUT_DIR, 'android', `Empawa-${this.buildType}.apk`);
      
      // Ensure android output directory exists
      fs.mkdirSync(path.join(BUILD_CONFIG.OUTPUT_DIR, 'android'), { recursive: true });
      fs.copyFileSync(apkSource, apkDest);
      
      console.log(`✅ Android build completed`);
    } catch (error) {
      throw new Error(`Android build failed: ${error.message}`);
    }
  }

  async notifyBuildStart() {
    try {
      await fetch(`${BUILD_CONFIG.ADMIN_API}${BUILD_CONFIG.BUILD_NOTIFICATION_ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buildId: this.buildId,
          status: 'started',
          platform: this.platform,
          buildType: this.buildType,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.warn(`⚠️ Failed to notify build start:`, error.message);
    }
  }

  async notifyBuildComplete() {
    try {
      await fetch(`${BUILD_CONFIG.ADMIN_API}${BUILD_CONFIG.BUILD_NOTIFICATION_ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buildId: this.buildId,
          status: 'completed',
          platform: this.platform,
          buildType: this.buildType,
          artifacts: this.getBuildArtifacts(),
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.warn(`⚠️ Failed to notify build completion:`, error.message);
    }
  }

  async notifyBuildFailed(error) {
    try {
      await fetch(`${BUILD_CONFIG.ADMIN_API}${BUILD_CONFIG.BUILD_NOTIFICATION_ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buildId: this.buildId,
          status: 'failed',
          platform: this.platform,
          buildType: this.buildType,
          error: error.message,
          timestamp: new Date().toISOString()
        })
      });
    } catch (notifyError) {
      console.warn(`⚠️ Failed to notify build failure:`, notifyError.message);
    }
  }

  getBuildArtifacts() {
    const artifacts = [];
    
    // Check for iOS artifacts
    if (fs.existsSync(path.join(BUILD_CONFIG.OUTPUT_DIR, 'ios'))) {
      const iosFiles = fs.readdirSync(path.join(BUILD_CONFIG.OUTPUT_DIR, 'ios'));
      artifacts.push(...iosFiles.map(file => `ios/${file}`));
    }
    
    // Check for Android artifacts
    if (fs.existsSync(path.join(BUILD_CONFIG.OUTPUT_DIR, 'android'))) {
      const androidFiles = fs.readdirSync(path.join(BUILD_CONFIG.OUTPUT_DIR, 'android'));
      artifacts.push(...androidFiles.map(file => `android/${file}`));
    }
    
    return artifacts;
  }
}

// Run the build pipeline
if (require.main === module) {
  const pipeline = new MobileBuildPipeline();
  pipeline.run();
}

module.exports = MobileBuildPipeline;