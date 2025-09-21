import { LLMResponse } from '../types';

export class LLMEngine {
  private responsePatterns = [
    {
      keywords: ['hello', 'hi', 'hey', 'greetings'],
      responses: [
        'Hello! How can I help you today?',
        'Hi there! What would you like to chat about?',
        'Hey! I\'m here to assist you with any questions you have.',
      ],
    },
    {
      keywords: ['how', 'what', 'explain'],
      responses: [
        'That\'s an interesting question. Let me think about this...',
        'Based on what I understand, here\'s my take on this topic...',
        'This is a complex subject. From my perspective...',
      ],
    },
    {
      keywords: ['help', 'assist', 'support'],
      responses: [
        'I\'d be happy to help you with that!',
        'Of course! Let me assist you with this.',
        'I\'m here to support you. What do you need help with?',
      ],
    },
  ];

  private getRandomResponse(responses: string[]): string {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private simulateTypingDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
  }

  async *generateResponse(
    messages: Array<{ role: string; content: string }>,
    options: {
      modelId: string;
      maxTokens?: number;
      temperature?: number;
    }
  ): AsyncGenerator<{ type: 'token' | 'error' | 'done'; content: string }, void, unknown> {
    try {
      const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';
      
      // Find matching pattern
      const lowerPrompt = lastUserMessage.toLowerCase();
      let selectedResponse = 'I understand what you\'re asking. Let me provide you with a thoughtful response about this topic.';
      
      for (const pattern of this.responsePatterns) {
        if (pattern.keywords.some(keyword => lowerPrompt.includes(keyword))) {
          selectedResponse = this.getRandomResponse(pattern.responses);
          break;
        }
      }

      // Add some contextual elaboration
      const elaborations = [
        ' This is something I find quite fascinating to discuss.',
        ' I hope this helps clarify things for you.',
        ' Feel free to ask if you need more details about this.',
        ' What are your thoughts on this?',
      ];
      
      const fullResponse = selectedResponse + this.getRandomResponse(elaborations);
      
      // Stream the response token by token
      const words = fullResponse.split(' ');
      
      for (let i = 0; i < words.length; i++) {
        const word = words[i] + (i < words.length - 1 ? ' ' : '');
        
        await this.simulateTypingDelay();
        
        yield {
          type: 'token' as const,
          content: word,
        };
      }
      
      yield {
        type: 'done' as const,
        content: '',
      };
    } catch (error) {
      yield {
        type: 'error' as const,
        content: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Keep the legacy generateText method for backward compatibility
  async generateText(
    prompt: string,
    options: {
      maxTokens?: number;
      temperature?: number;
      onToken?: (response: LLMResponse) => void;
    } = {}
  ): Promise<string> {
    const messages = [{ role: 'user', content: prompt }];
    const stream = this.generateResponse(messages, {
      modelId: 'default',
      maxTokens: options.maxTokens || 150,
      temperature: options.temperature || 0.7,
    });
    
    let fullResponse = '';
    for await (const chunk of stream) {
      if (chunk.type === 'token') {
        fullResponse += chunk.content;
        if (options.onToken) {
          options.onToken({
            token: chunk.content,
            isComplete: false,
          });
        }
      } else if (chunk.type === 'done') {
        if (options.onToken) {
          options.onToken({
            token: '',
            isComplete: true,
            fullResponse,
          });
        }
        break;
      }
    }
    
    return fullResponse;
  }
}

export const llmEngine = new LLMEngine();