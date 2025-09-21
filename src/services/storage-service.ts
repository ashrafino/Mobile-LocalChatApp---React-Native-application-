import AsyncStorage from '@react-native-async-storage/async-storage';
import { Conversation, LLMModel, AppSettings } from '../types';

// Storage keys
const STORAGE_KEYS = {
  CONVERSATIONS: '@LocalChatApp:conversations',
  MODELS: '@LocalChatApp:models',
  SETTINGS: '@LocalChatApp:settings',
  SELECTED_MODEL: '@LocalChatApp:selectedModel',
  CURRENT_CONVERSATION: '@LocalChatApp:currentConversation',
} as const;

export class StorageService {
  // Conversations
  static async saveConversations(conversations: Conversation[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.CONVERSATIONS,
        JSON.stringify(conversations)
      );
    } catch (error) {
      console.error('Failed to save conversations:', error);
      throw error;
    }
  }

  static async loadConversations(): Promise<Conversation[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      if (data) {
        const conversations = JSON.parse(data);
        // Convert date strings back to Date objects
        return conversations.map((conv: any) => ({
          ...conv,
          createdAt: new Date(conv.createdAt),
          updatedAt: new Date(conv.updatedAt),
          messages: conv.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        }));
      }
      return [];
    } catch (error) {
      console.error('Failed to load conversations:', error);
      return [];
    }
  }

  static async saveConversation(conversation: Conversation): Promise<void> {
    try {
      const conversations = await this.loadConversations();
      const existingIndex = conversations.findIndex(c => c.id === conversation.id);
      
      if (existingIndex >= 0) {
        conversations[existingIndex] = conversation;
      } else {
        conversations.push(conversation);
      }
      
      await this.saveConversations(conversations);
    } catch (error) {
      console.error('Failed to save conversation:', error);
      throw error;
    }
  }

  static async deleteConversation(conversationId: string): Promise<void> {
    try {
      const conversations = await this.loadConversations();
      const filtered = conversations.filter(c => c.id !== conversationId);
      await this.saveConversations(filtered);
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      throw error;
    }
  }

  // Models
  static async saveModels(models: LLMModel[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.MODELS,
        JSON.stringify(models)
      );
    } catch (error) {
      console.error('Failed to save models:', error);
      throw error;
    }
  }

  static async loadModels(): Promise<LLMModel[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.MODELS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load models:', error);
      return [];
    }
  }

  static async updateModel(modelId: string, updates: Partial<LLMModel>): Promise<void> {
    try {
      const models = await this.loadModels();
      const modelIndex = models.findIndex(m => m.id === modelId);
      
      if (modelIndex >= 0) {
        models[modelIndex] = { ...models[modelIndex], ...updates };
        await this.saveModels(models);
      }
    } catch (error) {
      console.error('Failed to update model:', error);
      throw error;
    }
  }

  // Settings
  static async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  static async loadSettings(): Promise<AppSettings | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to load settings:', error);
      return null;
    }
  }

  // Selected model
  static async saveSelectedModel(modelId: string | null): Promise<void> {
    try {
      if (modelId) {
        await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_MODEL, modelId);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.SELECTED_MODEL);
      }
    } catch (error) {
      console.error('Failed to save selected model:', error);
      throw error;
    }
  }

  static async loadSelectedModel(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.SELECTED_MODEL);
    } catch (error) {
      console.error('Failed to load selected model:', error);
      return null;
    }
  }

  // Current conversation
  static async saveCurrentConversation(conversationId: string | null): Promise<void> {
    try {
      if (conversationId) {
        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_CONVERSATION, conversationId);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_CONVERSATION);
      }
    } catch (error) {
      console.error('Failed to save current conversation:', error);
      throw error;
    }
  }

  static async loadCurrentConversation(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_CONVERSATION);
    } catch (error) {
      console.error('Failed to load current conversation:', error);
      return null;
    }
  }

  // Utility methods
  static async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw error;
    }
  }

  static async exportData(): Promise<{
    conversations: Conversation[];
    models: LLMModel[];
    settings: AppSettings | null;
  }> {
    try {
      const [conversations, models, settings] = await Promise.all([
        this.loadConversations(),
        this.loadModels(),
        this.loadSettings(),
      ]);

      return {
        conversations,
        models,
        settings,
      };
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  }

  static async importData(data: {
    conversations?: Conversation[];
    models?: LLMModel[];
    settings?: AppSettings;
  }): Promise<void> {
    try {
      const promises: Promise<void>[] = [];

      if (data.conversations) {
        promises.push(this.saveConversations(data.conversations));
      }

      if (data.models) {
        promises.push(this.saveModels(data.models));
      }

      if (data.settings) {
        promises.push(this.saveSettings(data.settings));
      }

      await Promise.all(promises);
    } catch (error) {
      console.error('Failed to import data:', error);
      throw error;
    }
  }
}