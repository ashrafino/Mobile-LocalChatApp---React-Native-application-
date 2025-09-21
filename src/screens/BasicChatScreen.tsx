import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { GiftedChat, IMessage } from 'react-native-gifted-chat';
import { chatService } from '../services/chat-service';
import { ChatMessage } from '../types';

const BasicChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const conversationId = 'default';

  useEffect(() => {
    loadConversation();
  }, []);

  const loadConversation = async () => {
    try {
      const savedMessages = await chatService.loadConversation(conversationId);
      const giftedMessages = savedMessages.map(msg => ({
        _id: msg._id,
        text: msg.text,
        createdAt: msg.createdAt,
        user: msg.user,
      }));
      setMessages(giftedMessages.reverse());
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  const onSend = useCallback(async (newMessages: IMessage[] = []) => {
    const userMessage = newMessages[0];
    
    // Add user message immediately
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, newMessages)
    );

    // Show typing indicator
    setIsTyping(true);

    // Create assistant message placeholder
    const assistantMessageId = Date.now() + 1;
    const assistantMessage: IMessage = {
      _id: assistantMessageId,
      text: '',
      createdAt: new Date(),
      user: {
        _id: 'assistant',
        name: 'AI Assistant',
      },
    };

    // Add empty assistant message
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, [assistantMessage])
    );

    try {
      // Send message and get streaming response
      let streamingText = '';
      await chatService.sendMessage(
        conversationId,
        userMessage.text,
        (token: string) => {
          streamingText += token;
          
          // Update the assistant message with streaming text
          setMessages(previousMessages =>
            previousMessages.map(msg =>
              msg._id === assistantMessageId
                ? { ...msg, text: streamingText.trim() }
                : msg
            )
          );
        }
      );

      setIsTyping(false);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
    }
  }, [conversationId]);

  return (
    <View style={styles.container}>
      <GiftedChat
        messages={messages}
        onSend={onSend}
        user={{
          _id: 'user',
          name: 'You',
        }}
        isTyping={isTyping}
        placeholder="Type a message..."
        alwaysShowSend
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default BasicChatScreen;
