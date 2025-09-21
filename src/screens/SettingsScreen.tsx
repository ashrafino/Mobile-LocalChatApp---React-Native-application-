import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useSettings, useModels } from '../context/AppContext';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const { models, selectedModelId, setSelectedModel } = useModels();

  const handleModelSelect = (modelId: string) => {
    setSelectedModel(modelId);
  };

  const handleTemperatureChange = (value: number) => {
    updateSettings({ temperature: value });
  };

  const handleMaxTokensChange = (value: number) => {
    updateSettings({ maxTokens: value });
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            updateSettings({
              theme: 'light',
              fontSize: 'medium',
              maxTokens: 2048,
              temperature: 0.7,
              systemPrompt: 'You are a helpful AI assistant.',
              autoSave: true,
              enableNotifications: true,
            });
          },
        },
      ]
    );
  };

  const temperatureOptions = [
    { value: 0.1, label: 'Very Focused (0.1)' },
    { value: 0.3, label: 'Focused (0.3)' },
    { value: 0.5, label: 'Balanced (0.5)' },
    { value: 0.7, label: 'Creative (0.7)' },
    { value: 0.9, label: 'Very Creative (0.9)' },
  ];

  const maxTokensOptions = [
    { value: 512, label: '512 tokens (Short)' },
    { value: 1024, label: '1024 tokens (Medium)' },
    { value: 2048, label: '2048 tokens (Long)' },
    { value: 4096, label: '4096 tokens (Very Long)' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Model Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI Model</Text>
        <Text style={styles.sectionDescription}>
          Choose which AI model to use for conversations
        </Text>
        
        {models.length > 0 ? (
          models.map((model) => (
            <TouchableOpacity
              key={model.id}
              style={[
                styles.modelOption,
                selectedModelId === model.id && styles.selectedModelOption,
              ]}
              onPress={() => handleModelSelect(model.id)}
            >
              <View style={styles.modelInfo}>
                <Text style={[
                  styles.modelName,
                  selectedModelId === model.id && styles.selectedModelText,
                ]}>
                  {model.name}
                </Text>
                <Text style={[
                  styles.modelDescription,
                  selectedModelId === model.id && styles.selectedModelDescription,
                ]}>
                  {model.description} • {model.size}
                </Text>
              </View>
              <View style={[
                styles.radioButton,
                selectedModelId === model.id && styles.radioButtonSelected,
              ]}>
                {selectedModelId === model.id && <View style={styles.radioButtonInner} />}
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.noModelsContainer}>
            <Text style={styles.noModelsText}>No models available</Text>
            <Text style={styles.noModelsSubtext}>
              Download models from the Model Manager to get started
            </Text>
          </View>
        )}
      </View>

      {/* Generation Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Generation Settings</Text>
        
        {/* Temperature */}
        <View style={styles.settingGroup}>
          <Text style={styles.settingLabel}>Creativity Level</Text>
          <Text style={styles.settingDescription}>
            Controls how creative or focused the AI responses are
          </Text>
          {temperatureOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.option,
                settings.temperature === option.value && styles.selectedOption,
              ]}
              onPress={() => handleTemperatureChange(option.value)}
            >
              <Text style={[
                styles.optionText,
                settings.temperature === option.value && styles.selectedOptionText,
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Max Tokens */}
        <View style={styles.settingGroup}>
          <Text style={styles.settingLabel}>Response Length</Text>
          <Text style={styles.settingDescription}>
            Maximum length of AI responses
          </Text>
          {maxTokensOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.option,
                settings.maxTokens === option.value && styles.selectedOption,
              ]}
              onPress={() => handleMaxTokensChange(option.value)}
            >
              <Text style={[
                styles.optionText,
                settings.maxTokens === option.value && styles.selectedOptionText,
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Auto Save Conversations</Text>
            <Text style={styles.settingDescription}>
              Automatically save conversations locally
            </Text>
          </View>
          <Switch
            value={settings.autoSave}
            onValueChange={(value) => updateSettings({ autoSave: value })}
            trackColor={{ false: '#767577', true: '#007AFF' }}
            thumbColor={settings.autoSave ? '#ffffff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Notifications</Text>
            <Text style={styles.settingDescription}>
              Receive notifications for app updates and tips
            </Text>
          </View>
          <Switch
            value={settings.enableNotifications}
            onValueChange={(value) => updateSettings({ enableNotifications: value })}
            trackColor={{ false: '#767577', true: '#007AFF' }}
            thumbColor={settings.enableNotifications ? '#ffffff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Theme</Text>
            <Text style={styles.settingDescription}>
              Choose app appearance
            </Text>
          </View>
          <Text style={styles.settingValue}>
            {settings.theme === 'light' ? 'Light' : 
             settings.theme === 'dark' ? 'Dark' : 'System'}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleResetSettings}
        >
          <Text style={styles.resetButtonText}>Reset to Defaults</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>LocalChat App v1.0.0</Text>
        <Text style={styles.footerSubtext}>Privacy-first AI assistant</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  selectedModelOption: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  selectedModelText: {
    color: '#007AFF',
  },
  modelDescription: {
    fontSize: 14,
    color: '#666',
  },
  selectedModelDescription: {
    color: '#0066cc',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: '#007AFF',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  noModelsContainer: {
    alignItems: 'center',
    padding: 24,
  },
  noModelsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  noModelsSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  settingGroup: {
    marginBottom: 24,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  option: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  selectedOption: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  selectedOptionText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  resetButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
  },
});