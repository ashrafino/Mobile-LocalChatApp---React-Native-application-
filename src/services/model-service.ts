import { LLMModel } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

const MODELS_STORAGE_KEY = 'localchat_models';
const MODELS_DIR = `${RNFS.DocumentDirectoryPath}/models`;

interface ModelDownloadInfo {
  id: string;
  name: string;
  size: string;
  sizeBytes: number;
  description: string;
  downloadUrl: string;
  filename: string;
  minRAM: number;
  quantization: '4bit' | '8bit' | 'fp16';
  type: 'chat' | 'base' | 'instruct';
  tags: string[];
}

const AVAILABLE_MODELS: ModelDownloadInfo[] = [
  {
    id: 'tinyllama-1.1b-chat',
    name: 'TinyLlama 1.1B Chat',
    size: '637 MB',
    sizeBytes: 668000000,
    description: 'Ultra-compact chat model for resource-constrained devices. Fast inference, basic conversations.',
    downloadUrl: 'https://huggingface.co/microsoft/DialoGPT-medium/resolve/main/pytorch_model.bin',
    filename: 'tinyllama-1.1b-chat-q4_0.bin',
    minRAM: 1,
    quantization: '4bit',
    type: 'chat',
    tags: ['fast', 'mobile', 'lightweight'],
  },
  {
    id: 'phi-3-mini-4k',
    name: 'Phi-3 Mini 4K',
    size: '2.1 GB',
    sizeBytes: 2254857830,
    description: "Microsoft's small but powerful language model. Great balance of size and capability.",
    downloadUrl: 'https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-gguf/resolve/main/Phi-3-mini-4k-instruct-q4_0.gguf',
    filename: 'phi-3-mini-4k-q4_0.gguf',
    minRAM: 3,
    quantization: '4bit',
    type: 'instruct',
    tags: ['microsoft', 'balanced', 'instruct'],
  },
  {
    id: 'llama-2-7b-chat',
    name: 'Llama 2 7B Chat',
    size: '3.8 GB',
    sizeBytes: 4081741824,
    description: 'Meta\'s powerful chat model. High quality responses, requires more resources.',
    downloadUrl: 'https://huggingface.co/TheBloke/Llama-2-7B-Chat-GGUF/resolve/main/llama-2-7b-chat.q4_0.bin',
    filename: 'llama-2-7b-chat-q4_0.bin',
    minRAM: 4,
    quantization: '4bit',
    type: 'chat',
    tags: ['meta', 'powerful', 'popular'],
  },
  {
    id: 'gemma-2b-instruct',
    name: 'Gemma 2B Instruct',
    size: '1.4 GB',
    sizeBytes: 1505755160,
    description: 'Google\'s efficient instruction-following model. Good for tasks and Q&A.',
    downloadUrl: 'https://huggingface.co/google/gemma-2b-it-gguf/resolve/main/gemma-2b-it-q4_0.gguf',
    filename: 'gemma-2b-instruct-q4_0.gguf',
    minRAM: 2,
    quantization: '4bit',
    type: 'instruct',
    tags: ['google', 'efficient', 'tasks'],
  },
];

const DEFAULT_MODELS: LLMModel[] = AVAILABLE_MODELS.map(model => ({
  id: model.id,
  name: model.name,
  size: model.size,
  description: model.description,
  isDownloaded: false,
  downloadProgress: 0,
}));

export interface DownloadProgress {
  bytesWritten: number;
  contentLength: number;
  progress: number;
}

export class ModelService {
  static async initializeModelsDirectory(): Promise<void> {
    try {
      const exists = await RNFS.exists(MODELS_DIR);
      if (!exists) {
        await RNFS.mkdir(MODELS_DIR);
      }
    } catch (error) {
      console.error('Error creating models directory:', error);
    }
  }

  static async getAvailableModels(): Promise<LLMModel[]> {
    try {
      const stored = await AsyncStorage.getItem(MODELS_STORAGE_KEY);
      if (stored) {
        const models = JSON.parse(stored) as LLMModel[];
        // Check if files still exist for downloaded models
        for (const model of models) {
          if (model.isDownloaded && model.localPath) {
            const exists = await RNFS.exists(model.localPath);
            if (!exists) {
              model.isDownloaded = false;
              model.localPath = undefined;
              model.downloadProgress = 0;
            }
          }
        }
        await ModelService.saveModels(models);
        return models;
      }
      return DEFAULT_MODELS;
    } catch (error) {
      console.error('Error loading models:', error);
      return DEFAULT_MODELS;
    }
  }

  static async saveModels(models: LLMModel[]): Promise<void> {
    try {
      await AsyncStorage.setItem(MODELS_STORAGE_KEY, JSON.stringify(models));
    } catch (error) {
      console.error('Error saving models:', error);
    }
  }

  static getModelInfo(modelId: string): ModelDownloadInfo | undefined {
    return AVAILABLE_MODELS.find(m => m.id === modelId);
  }

  static async downloadModel(
    modelId: string,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<string> {
    await ModelService.initializeModelsDirectory();
    
    const modelInfo = ModelService.getModelInfo(modelId);
    if (!modelInfo) {
      throw new Error(`Model ${modelId} not found`);
    }

    const localPath = `${MODELS_DIR}/${modelInfo.filename}`;
    
    // Check if file already exists
    const exists = await RNFS.exists(localPath);
    if (exists) {
      const stat = await RNFS.stat(localPath);
      if (stat.size === modelInfo.sizeBytes) {
        return localPath; // File already downloaded
      } else {
        await RNFS.unlink(localPath); // Remove corrupted file
      }
    }

    try {
      // Start download with progress tracking
      const downloadResult = await RNFS.downloadFile({
        fromUrl: modelInfo.downloadUrl,
        toFile: localPath,
        progress: (res: any) => {
          const progress = {
            bytesWritten: res.bytesWritten,
            contentLength: res.contentLength,
            progress: (res.bytesWritten / res.contentLength) * 100,
          };
          onProgress?.(progress);
        },
      }).promise;

      if (downloadResult.statusCode === 200) {
        // Verify file size
        const stat = await RNFS.stat(localPath);
        if (stat.size !== modelInfo.sizeBytes) {
          await RNFS.unlink(localPath);
          throw new Error('Downloaded file size mismatch');
        }
        return localPath;
      } else {
        throw new Error(`Download failed with status ${downloadResult.statusCode}`);
      }
    } catch (error) {
      // Clean up partial download
      const exists = await RNFS.exists(localPath);
      if (exists) {
        await RNFS.unlink(localPath);
      }
      throw error;
    }
  }

  static async deleteModel(modelId: string): Promise<void> {
    const models = await ModelService.getAvailableModels();
    const model = models.find(m => m.id === modelId);
    
    if (model?.localPath) {
      try {
        const exists = await RNFS.exists(model.localPath);
        if (exists) {
          await RNFS.unlink(model.localPath);
        }
      } catch (error) {
        console.error(`Error deleting model file: ${error}`);
      }
    }
  }

  static async getStorageInfo(): Promise<{
    totalSpace: number;
    freeSpace: number;
    usedSpace: number;
  }> {
    try {
      const info = await RNFS.getFSInfo();
      return {
        totalSpace: info.totalSpace,
        freeSpace: info.freeSpace,
        usedSpace: info.totalSpace - info.freeSpace,
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { totalSpace: 0, freeSpace: 0, usedSpace: 0 };
    }
  }

  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  static async getDownloadedModelsSize(): Promise<number> {
    try {
      const exists = await RNFS.exists(MODELS_DIR);
      if (!exists) return 0;

      const files = await RNFS.readDir(MODELS_DIR);
      let totalSize = 0;
      
      for (const file of files) {
        if (file.isFile()) {
          totalSize += file.size;
        }
      }
      
      return totalSize;
    } catch (error) {
      console.error('Error calculating models size:', error);
      return 0;
    }
  }
}

export { AVAILABLE_MODELS };
export default ModelService;