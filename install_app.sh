#!/bin/bash

# Install LocalChat App Script
# This script resolves storage issues and installs the app

echo "📱 LocalChat App Installation Script"
echo "===================================="

# Set Android paths
export ANDROID_HOME="/Users/macbook/Library/Android/sdk"
export JAVA_HOME="/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"

# Check if emulator is running
echo "🔍 Checking emulator status..."
if $ANDROID_HOME/platform-tools/adb devices | grep -q "device$"; then
    echo "✅ Emulator is running"
else
    echo "❌ No emulator detected. Please start an emulator first."
    exit 1
fi

# Clear more space on emulator
echo "🧹 Freeing up storage space..."
$ANDROID_HOME/platform-tools/adb shell "pm clear com.android.chrome" 2>/dev/null || true
$ANDROID_HOME/platform-tools/adb shell "pm clear com.android.providers.downloads" 2>/dev/null || true
$ANDROID_HOME/platform-tools/adb shell "pm clear com.google.android.gms" 2>/dev/null || true
$ANDROID_HOME/platform-tools/adb shell "rm -rf /data/local/tmp/*" 2>/dev/null || true
$ANDROID_HOME/platform-tools/adb shell "pm clear com.android.vending" 2>/dev/null || true

# Remove any existing installation of our app
echo "📱 Removing any existing LocalChat installation..."
$ANDROID_HOME/platform-tools/adb shell "pm uninstall com.localchatapp" 2>/dev/null || true

# Check available space
echo "💾 Checking available storage..."
AVAILABLE=$($ANDROID_HOME/platform-tools/adb shell "df -h /data" | tail -1 | awk '{print $4}')
echo "Available space: $AVAILABLE"

# Try to install the APK
echo "📦 Installing LocalChat App..."
if $ANDROID_HOME/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk; then
    echo ""
    echo "🎉 SUCCESS! LocalChat App installed successfully!"
    echo ""
    echo "🚀 Starting the app..."
    $ANDROID_HOME/platform-tools/adb shell "am start -n com.localchatapp/.MainActivity" 2>/dev/null || true
    echo ""
    echo "✅ App should now be visible on your emulator!"
    echo "💡 If the app doesn't appear, check the emulator screen or try manually launching 'LocalChatApp'"
else
    echo ""
    echo "❌ Installation failed due to storage constraints"
    echo ""
    echo "🛠️  SOLUTIONS:"
    echo "1. Wipe emulator data:"
    echo "   $ANDROID_HOME/emulator/emulator -avd Medium_Phone_API_35 -wipe-data"
    echo ""
    echo "2. Or create a new emulator with more storage in Android Studio:"
    echo "   - Open Android Studio"
    echo "   - Go to AVD Manager"
    echo "   - Create Virtual Device"
    echo "   - Choose a device with more internal storage (8GB+)"
    echo ""
    echo "3. Or try running on a physical device:"
    echo "   - Enable Developer Options and USB Debugging"
    echo "   - Connect device via USB"
    echo "   - Run: npx react-native run-android"
fi

echo ""
echo "📱 Installation script completed"