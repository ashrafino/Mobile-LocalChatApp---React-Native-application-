#!/bin/bash

# Android Build Fix Script for LocalChatApp
# This script resolves Java version conflicts and rebuilds the Android app

echo "🔧 Android Build Fix Script Started"
echo "=================================="

# Set Java 17 environment
export JAVA_HOME="/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"

echo "✅ Java Environment:"
java -version
echo "JAVA_HOME: $JAVA_HOME"
echo ""

# Navigate to project directory
cd "/Users/macbook/Documents/MyPdf Pobile app/LLM APP/LocalChatApp"

echo "🧹 Cleaning build caches..."

# Stop all Gradle daemons
./android/gradlew --stop 2>/dev/null || true

# Clean all build artifacts
rm -rf node_modules/.cache
rm -rf android/.gradle
rm -rf android/app/build
rm -rf android/build
rm -rf ~/.gradle/caches
rm -rf ~/.gradle/daemon
rm -rf /tmp/react-*
rm -rf /tmp/metro-*

echo "✅ Build caches cleaned"

# Reset Metro cache
npx react-native start --reset-cache &
METRO_PID=$!
sleep 3
kill $METRO_PID 2>/dev/null || true

echo "✅ Metro cache reset"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo "🔨 Building Android APK..."

# Build Android with explicit Java path
cd android
JAVA_HOME="/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home" ./gradlew clean
JAVA_HOME="/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home" ./gradlew assembleDebug

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SUCCESS! Android APK built successfully!"
    echo "APK location: android/app/build/outputs/apk/debug/app-debug.apk"
    echo ""
    echo "🚀 To install on device/emulator:"
    echo "adb install android/app/build/outputs/apk/debug/app-debug.apk"
else
    echo ""
    echo "❌ Build failed. Check the error messages above."
    echo "Common solutions:"
    echo "1. Ensure Android SDK is properly installed"
    echo "2. Check that ANDROID_HOME is set correctly"
    echo "3. Verify emulator is running: adb devices"
fi

echo ""
echo "🔧 Build script completed"