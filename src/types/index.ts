// Core TypeScript interfaces for LocalChat App

export interface ModelInfo {
  id: string;
  name: string;
  size: string;
  description: string;
  downloadUrl: string;
  minRAM: number;
  quantization: '4bit' | '8bit' | 'fp16';
  type: 'base' | 'chat' | 'instruct';
  isDownloaded: boolean;
  downloadProgress?: number;
  localPath?: string;
}

export interface ChatMessage {
  _id: string | number;
  text: string;
  createdAt: Date;
  user: {
    _id: string | number;
    name: string;
    avatar?: string;
  };
}

export interface LLMModel {
  id: string;
  name: string;
  size: string;
  description: string;
  isDownloaded: boolean;
  downloadProgress?: number;
  localPath?: string;
}

export interface LLMResponse {
  token: string;
  isComplete: boolean;
  fullResponse?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  modelId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppState {
  selectedModel: ModelInfo | null;
  conversations: Conversation[];
  currentConversationId: string | null;
  isModelLoading: boolean;
  settings: AppSettings;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  maxContextLength: number;
  temperature: number;
  topP: number;
  topK: number;
  repeatPenalty: number;
  adFrequency: 'low' | 'medium' | 'high';
  isPremium: boolean;
  autoDownloadOnWifi: boolean;
  maxStorageGB: number;
}

export interface DownloadProgress {
  modelId: string;
  progress: number;
  status: 'downloading' | 'completed' | 'error' | 'paused';
  error?: string;
}

export interface AdConfig {
  bannerId: string;
  interstitialId: string;
  rewardedId: string;
  frequency: {
    interstitial: number; // messages between ads
    banner: boolean;
  };
}

// Navigation types
export type RootStackParamList = {
  ModelSelection: undefined;
  Chat: { conversationId?: string };
  Settings: undefined;
  ModelManager: undefined;
};

// API Response types
export interface ModelDownloadResponse {
  success: boolean;
  message: string;
  downloadUrl?: string;
}

export interface ModelMetadata {
  tokenizer: string;
  contextLength: number;
  vocabulary: number;
  parameters: string;
}