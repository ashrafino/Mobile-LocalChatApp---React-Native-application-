# LocalChatApp 🤖💬

**A Privacy-First AI Chat Assistant for Mobile**

LocalChatApp is a React Native application that brings powerful AI conversation capabilities directly to your mobile device with complete offline functionality. No data leaves your device - all AI processing happens locally.

## ✨ Key Features

### 🔒 **Privacy First**
- **100% Offline AI** - All conversations happen locally on your device
- **No Data Collection** - Your conversations never leave your phone
- **Local Storage** - Messages saved securely on device only

### 🤖 **Advanced AI Models**
- **Multiple AI Models** - Choose from TinyLlama, Phi-3, Llama 2, Gemma
- **Smart Downloads** - Download only the models you need (637MB - 3.8GB)
- **Model Management** - Easy download, delete, and switch between models
- **Real-time Progress** - See download progress and storage usage

### 💬 **Rich Chat Experience**
- **Streaming Responses** - See AI responses as they're generated
- **Message History** - Persistent conversation storage
- **Modern UI** - Clean, intuitive chat interface
- **Message Management** - Delete, edit, and organize conversations

### ⚙️ **Customizable Settings**
- **Generation Control** - Adjust creativity, response length
- **Model Selection** - Switch between downloaded models
- **Storage Management** - Monitor and manage device storage
- **Theme Options** - Light, dark, and system themes

## 🛠 Technical Stack

- **React Native 0.72.6** - Cross-platform mobile framework
- **TypeScript** - Type-safe development
- **JavaScript-based LLM Engine** - Local AI inference
- **AsyncStorage** - Persistent data storage
- **React Navigation** - Screen navigation
- **Context API** - State management

## 📱 Device Requirements

- **Android 6.0+** or **iOS 11.0+**
- **2-4GB RAM** (depending on model)
- **1-4GB Storage** (for AI models)
- **ARM64 Processor** (recommended)

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Metro Server**
   ```bash
   npx react-native start
   ```

3. **Run on Device**
   ```bash
   # Android
   npx react-native run-android
   
   # iOS
   npx react-native run-ios
   ```

4. **Download AI Model**
   - Open Model Manager
   - Choose a model (start with TinyLlama for fastest download)
   - Wait for download completion
   - Start chatting!

## 🎯 Perfect For

- **Privacy-conscious users** who want AI without cloud dependency
- **Offline scenarios** - travel, poor connectivity, data-sensitive environments
- **Developers** learning local AI implementation
- **Students** exploring AI without API costs
- **Professionals** needing confidential AI assistance

---

*Built with ❤️ for privacy and offline AI accessibility*

# Getting Started

>**Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Step 1: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
# using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

### For Android

```bash
# using npm
npm run android

# OR using Yarn
yarn android
```

### For iOS

```bash
# using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

## Step 3: Modifying your App

Now that you have successfully run the app, let's modify it.

1. Open `App.tsx` in your text editor of choice and edit some lines.
2. For **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Developer Menu** (<kbd>Ctrl</kbd> + <kbd>M</kbd> (on Window and Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (on macOS)) to see your changes!

   For **iOS**: Hit <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in your iOS Simulator to reload the app and see your changes!

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [Introduction to React Native](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you can't get this to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
