import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';

import { AppProvider } from './src/context/AppContext';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { ChatScreen } from './src/components/ChatScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ModelManagerScreen } from './src/screens/ModelManagerScreen';
import { RootStackParamList } from './src/types';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Chat"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="Chat"
          component={ChatScreenWrapper}
          options={{
            title: 'LocalChat',
            headerRight: () => null, // TODO: Add menu button
          }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: 'Settings',
          }}
        />
        <Stack.Screen
          name="ModelManager"
          component={ModelManagerScreen}
          options={{
            title: 'Model Manager',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const ChatScreenWrapper: React.FC = () => {
  // For now, use a default conversation ID
  // In a real app, this would come from navigation params or be created dynamically
  const defaultConversationId = 'default-conversation';
  
  return <ChatScreen conversationId={defaultConversationId} />;
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar
            barStyle="light-content"
            backgroundColor="#007AFF"
          />
          <AppNavigator />
        </AppProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
};

export default App;