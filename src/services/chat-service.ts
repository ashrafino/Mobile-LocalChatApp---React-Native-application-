import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatMessage } from '../types';
import { llmEngine } from './llm-engine';

export class ChatService {
  private conversations: Map<string, ChatMessage[]> = new Map();

  async loadConversation(conversationId: string): Promise<ChatMessage[]> {
    try {
      const stored = await AsyncStorage.getItem(`conversation_${conversationId}`);
      if (stored) {
        const messages = JSON.parse(stored);
        this.conversations.set(conversationId, messages);
        return messages;
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
    return [];
  }

  async saveConversation(conversationId: string, messages: ChatMessage[]): Promise<void> {
    try {
      await AsyncStorage.setItem(`conversation_${conversationId}`, JSON.stringify(messages));
      this.conversations.set(conversationId, messages);
    } catch (error) {
      console.error('Error saving conversation:', error);
    }
  }

  async sendMessage(
    conversationId: string,
    message: string,
    onStreamToken?: (token: string) => void
  ): Promise<ChatMessage> {
    const userMessage: ChatMessage = {
      _id: Date.now(),
      text: message,
      createdAt: new Date(),
      user: {
        _id: 'user',
        name: 'You',
      },
    };

    // Add user message to conversation
    const conversation = this.conversations.get(conversationId) || [];
    conversation.push(userMessage);
    await this.saveConversation(conversationId, conversation);

    // Build context from recent messages
    const context = this.buildContext(conversation);
    const prompt = `${context}\n\nUser: ${message}\nAssistant:`;

    // Create assistant message placeholder  
    const assistantMessage: ChatMessage = {
      _id: Date.now() + 1,
      text: '',
      createdAt: new Date(),
      user: {
        _id: 'assistant',
        name: 'AI Assistant',
      },
    };

    // Generate response using LLM
    let fullResponse = '';
    await llmEngine.generateText(prompt, {
      maxTokens: 200,
      temperature: 0.7,
      onToken: (response) => {
        fullResponse += response.token;
        assistantMessage.text = fullResponse.trim();
        
        if (onStreamToken) {
          onStreamToken(response.token);
        }
        
        if (response.isComplete) {
          // Save final message
          conversation.push(assistantMessage);
          this.saveConversation(conversationId, conversation);
        }
      },
    });

    return assistantMessage;
  }

  private buildContext(messages: ChatMessage[]): string {
    // Use last 6 messages for context (3 exchanges)
    const recentMessages = messages.slice(-6);
    
    return recentMessages
      .map(msg => {
        const role = msg.user._id === 'user' ? 'User' : 'Assistant';
        return `${role}: ${msg.text}`;
      })
      .join('\n');
  }

  getConversation(conversationId: string): ChatMessage[] {
    return this.conversations.get(conversationId) || [];
  }

  async clearConversation(conversationId: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`conversation_${conversationId}`);
      this.conversations.delete(conversationId);
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  }
}

export const chatService = new ChatService();