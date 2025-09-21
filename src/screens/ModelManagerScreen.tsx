import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useModels, useAppStatus } from '../context/AppContext';
import ModelService, { DownloadProgress } from '../services/model-service';
import { LLMModel } from '../types';
import { LoadingSpinner, ProgressBar, InlineLoading } from '../components/LoadingComponents';
import { ErrorDisplay } from '../components/NotificationComponents';

export const ModelManagerScreen: React.FC = () => {
  const { models, updateModel, setModels, setSelectedModel } = useModels();
  const { isLoading, error, setLoading, setError } = useAppStatus();
  const [downloadingModels, setDownloadingModels] = useState<Set<string>>(new Set());
  const [storageInfo, setStorageInfo] = useState<{
    totalSpace: number;
    freeSpace: number;
    usedSpace: number;
  } | null>(null);

  // Load storage info and models on mount
  useEffect(() => {
    loadStorageInfo();
    loadModels();
  }, []);

  const loadStorageInfo = async () => {
    try {
      const info = await ModelService.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.error('Error loading storage info:', error);
    }
  };

  const loadModels = async () => {
    try {
      const availableModels = await ModelService.getAvailableModels();
      setModels(availableModels);
    } catch (error) {
      console.error('Error loading models:', error);
      setError('Failed to load models');
    }
  };

  const handleDownloadModel = async (model: LLMModel) => {
    if (downloadingModels.has(model.id)) return;

    // Check storage space
    if (storageInfo && storageInfo.freeSpace < 1000000000) { // Less than 1GB
      Alert.alert(
        'Insufficient Storage',
        'You need at least 1GB of free space to download models. Please free up some space and try again.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Download Model',
      `This will download ${model.name} (${model.size}). The download will happen in the background.\n\nMake sure you have a stable internet connection.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: () => startModelDownload(model),
        },
      ]
    );
  };

  const startModelDownload = async (model: LLMModel) => {
    setDownloadingModels(prev => new Set(prev).add(model.id));
    setError(null);

    try {
      const modelInfo = ModelService.getModelInfo(model.id);
      if (!modelInfo) {
        throw new Error('Model information not found');
      }

      const localPath = await ModelService.downloadModel(
        model.id,
        (progress: DownloadProgress) => {
          updateModel(model.id, {
            ...model,
            downloadProgress: Math.round(progress.progress),
          });
        }
      );

      // Mark as downloaded
      updateModel(model.id, {
        ...model,
        isDownloaded: true,
        downloadProgress: 100,
        localPath,
      });

      // Set as selected if it's the first downloaded model
      const downloadedModels = models.filter(m => m.isDownloaded);
      if (downloadedModels.length === 0) {
        setSelectedModel(model.id);
      }

      Alert.alert(
        'Download Complete',
        `${model.name} has been downloaded successfully and is ready to use.`,
        [{ text: 'OK' }]
      );

      // Reload storage info
      loadStorageInfo();
    } catch (error: any) {
      setError(`Failed to download ${model.name}: ${error.message}`);
      updateModel(model.id, {
        ...model,
        downloadProgress: 0,
      });
    } finally {
      setDownloadingModels(prev => {
        const newSet = new Set(prev);
        newSet.delete(model.id);
        return newSet;
      });
    }
  };

  const handleDeleteModel = async (model: LLMModel) => {
    Alert.alert(
      'Delete Model',
      `Are you sure you want to delete ${model.name}? This will free up ${model.size} of storage.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await ModelService.deleteModel(model.id);
              updateModel(model.id, {
                ...model,
                isDownloaded: false,
                downloadProgress: 0,
                localPath: undefined,
              });
              loadStorageInfo(); // Reload storage info
            } catch (error) {
              setError(`Failed to delete ${model.name}`);
            }
          },
        },
      ]
    );
  };

  const isDownloading = (modelId: string) => downloadingModels.has(modelId);

  const getModelInfo = (modelId: string) => {
    return ModelService.getModelInfo(modelId);
  };

  const formatRAMRequirement = (minRAM: number) => {
    return `${minRAM}+ GB RAM recommended`;
  };

  const getQuantizationLabel = (quantization: string) => {
    switch (quantization) {
      case '4bit':
        return '4-bit (Optimized)';
      case '8bit':
        return '8-bit (Balanced)';
      case 'fp16':
        return '16-bit (Full Quality)';
      default:
        return quantization;
    }
  };

  const formatBytes = (bytes: number) => ModelService.formatBytes(bytes);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Model Manager</Text>
          <Text style={styles.subtitle}>
            Download and manage AI models for offline use
          </Text>
        </View>

        {/* Storage Info */}
        {storageInfo && (
          <View style={styles.storageCard}>
            <Text style={styles.storageTitle}>📱 Device Storage</Text>
            <Text style={styles.storageText}>
              Free: {formatBytes(storageInfo.freeSpace)} / Total: {formatBytes(storageInfo.totalSpace)}
            </Text>
            <View style={styles.storageBar}>
              <View 
                style={[
                  styles.storageUsed,
                  { width: `${(storageInfo.usedSpace / storageInfo.totalSpace) * 100}%` }
                ]}
              />
            </View>
          </View>
        )}

        {error && (
          <ErrorDisplay
            error={error}
            onDismiss={() => setError(null)}
          />
        )}

        <View style={styles.modelsContainer}>
          {models.map((model) => {
            const modelInfo = getModelInfo(model.id);
            const downloading = isDownloading(model.id);
            const downloaded = model.isDownloaded || false;
            const progress = model.downloadProgress || 0;

            return (
              <View key={model.id} style={styles.modelCard}>
                <View style={styles.modelHeader}>
                  <View style={styles.modelInfo}>
                    <Text style={styles.modelName}>{model.name}</Text>
                    <Text style={styles.modelDescription}>
                      {model.description}
                    </Text>
                  </View>
                  <View style={styles.modelBadge}>
                    <Text style={styles.modelSize}>{model.size}</Text>
                  </View>
                </View>

                {modelInfo && (
                  <View style={styles.modelDetails}>
                    <Text style={styles.modelDetail}>
                      💾 {formatRAMRequirement(modelInfo.minRAM)}
                    </Text>
                    <Text style={styles.modelDetail}>
                      ⚡ {getQuantizationLabel(modelInfo.quantization)}
                    </Text>
                    <Text style={styles.modelDetail}>
                      🤖 {modelInfo.type.charAt(0).toUpperCase() + modelInfo.type.slice(1)} Model
                    </Text>
                    <Text style={styles.modelDetail}>
                      🏷️ {modelInfo.tags.join(', ')}
                    </Text>
                  </View>
                )}

                {downloading && (
                  <View style={styles.progressContainer}>
                    <Text style={styles.progressText}>
                      Downloading... {progress}%
                    </Text>
                    <ProgressBar
                      progress={progress}
                      showPercentage={false}
                      height={6}
                    />
                  </View>
                )}

                <View style={styles.modelActions}>
                  {downloaded ? (
                    <View style={styles.downloadedActions}>
                      <View style={styles.downloadedIndicator}>
                        <Text style={styles.downloadedText}>✅ Downloaded</Text>
                        {model.localPath && (
                          <Text style={styles.pathText}>
                            📁 {model.localPath.split('/').pop()}
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteModel(model)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  ) : downloading ? (
                    <View style={styles.downloadingIndicator}>
                      <InlineLoading size="small" text="Downloading..." />
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.downloadButton}
                      onPress={() => handleDownloadModel(model)}
                    >
                      <Text style={styles.downloadButtonText}>
                        📥 Download
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerNote}>
            💡 Models are downloaded once and stored locally for offline use.
            Smaller models are faster but may be less capable.
          </Text>
          <Text style={styles.footerNote}>
            🌐 Downloads require internet connection and may take time depending on model size.
          </Text>
        </View>
      </ScrollView>

      <LoadingSpinner visible={isLoading} text="Processing..." />
    </View>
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
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  storageCard: {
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
  storageTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  storageText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  storageBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  storageUsed: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  modelsContainer: {
    gap: 16,
  },
  modelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  modelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  modelInfo: {
    flex: 1,
    marginRight: 12,
  },
  modelName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  modelDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  modelBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  modelSize: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  modelDetails: {
    marginBottom: 16,
    gap: 4,
  },
  modelDetail: {
    fontSize: 12,
    color: '#888',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  modelActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  downloadedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  downloadedIndicator: {
    flex: 1,
  },
  downloadedText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  pathText: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  downloadingIndicator: {
    flex: 1,
    alignItems: 'center',
  },
  downloadButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  footerNote: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
});