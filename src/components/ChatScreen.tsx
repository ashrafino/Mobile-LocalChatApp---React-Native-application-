import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { ChatMessage } from '../types';
import { useConversations, useModels, useAppStatus } from '../context/AppContext';
import { LLMEngine } from '../services/llm-engine';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';

interface ChatScreenProps {
  conversationId: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ conversationId }) => {
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  
  const { conversations, addMessage, updateMessage } = useConversations();
  const { selectedModelId } = useModels();
  const { setError } = useAppStatus();
  
  const conversation = conversations.find(c => c.id === conversationId);
  const messages = conversation?.messages || [];

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || !selectedModelId || !conversation) {
      if (!selectedModelId) {
        Alert.alert('No Model Selected', 'Please select an LLM model first.');
      }
      return;
    }

    const userMessage: ChatMessage = {
      _id: Date.now().toString(),
      text: inputText.trim(),
      createdAt: new Date(),
      user: {
        _id: 'user',
        name: 'You',
      },
    };

    // Add user message
    addMessage(conversationId, userMessage);
    setInputText('');
    setIsStreaming(true);

    try {
      // Create assistant message placeholder
      const assistantMessage: ChatMessage = {
        _id: (Date.now() + 1).toString(),
        text: '',
        createdAt: new Date(),
        user: {
          _id: 'assistant',
          name: 'AI Assistant',
        },
      };
      
      addMessage(conversationId, assistantMessage);

      // Get streaming response using LLMEngine
      const messageHistory = conversation.messages.concat(userMessage).map(msg => ({
        role: msg.user._id === 'user' ? 'user' : 'assistant',
        content: msg.text,
      }));

      const stream = LLMEngine.generateResponse(messageHistory, {
        modelId: selectedModelId,
        maxTokens: 2048,
        temperature: 0.7,
      });

      let fullResponse = '';
      
      for await (const chunk of stream) {
        if (chunk.type === 'token') {
          fullResponse += chunk.content;
          updateMessage(conversationId, assistantMessage._id.toString(), {
            text: fullResponse,
          });
        } else if (chunk.type === 'error') {
          setError(chunk.content);
          updateMessage(conversationId, assistantMessage._id.toString(), {
            text: 'Error generating response. Please try again.',
          });
          break;
        } else if (chunk.type === 'done') {
          break;
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setError('Failed to send message. Please try again.');
    } finally {
      setIsStreaming(false);
    }
  };

  const renderMessage = ({ item, index }: { item: ChatMessage; index: number }) => {
    const isLastMessage = index === messages.length - 1;
    return (
      <MessageBubble
        message={item}
        isLastMessage={isLastMessage}
      />
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateText}>
        👋 Welcome! Start a conversation with your AI assistant.
      </Text>
      <Text style={styles.emptyStateSubtext}>
        {selectedModelId 
          ? 'Type a message below to get started'
          : 'Please select a model first from the settings'
        }
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id.toString()}
        style={styles.messagesList}
        contentContainerStyle={[
          styles.messagesContainer,
          messages.length === 0 && styles.emptyContainer,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
      
      {isStreaming && (
        <View style={styles.typingContainer}>
          <TypingIndicator />
        </View>
      )}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type your message..."
          placeholderTextColor="#999"
          multiline
          maxLength={2000}
          editable={!isStreaming}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!inputText.trim() || isStreaming) && styles.sendButtonDisabled,
          ]}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isStreaming}
        >
          <Text style={[
            styles.sendButtonText,
            (!inputText.trim() || isStreaming) && styles.sendButtonTextDisabled,
          ]}>
            Send
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  messagesList: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  typingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
    backgroundColor: '#fafafa',
  },
  sendButton: {
    marginLeft: 12,
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButtonTextDisabled: {
    color: '#999',
  },
});