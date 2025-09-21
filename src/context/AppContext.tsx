import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { ChatMessage, Conversation, LLMModel, AppSettings } from '../types';

// State interface
export interface AppState {
  conversations: Conversation[];
  currentConversationId: string | null;
  models: LLMModel[];
  selectedModelId: string | null;
  settings: AppSettings;
  isLoading: boolean;
  error: string | null;
  isModelLoading: boolean;
  modelLoadingProgress: number;
}

// Action types
export type AppAction =
  | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
  | { type: 'ADD_CONVERSATION'; payload: Conversation }
  | { type: 'UPDATE_CONVERSATION'; payload: { id: string; conversation: Partial<Conversation> } }
  | { type: 'DELETE_CONVERSATION'; payload: string }
  | { type: 'SET_CURRENT_CONVERSATION'; payload: string | null }
  | { type: 'ADD_MESSAGE'; payload: { conversationId: string; message: ChatMessage } }
  | { type: 'UPDATE_MESSAGE'; payload: { conversationId: string; messageId: string; message: Partial<ChatMessage> } }
  | { type: 'SET_MODELS'; payload: LLMModel[] }
  | { type: 'UPDATE_MODEL'; payload: { id: string; model: Partial<LLMModel> } }
  | { type: 'SET_SELECTED_MODEL'; payload: string | null }
  | { type: 'SET_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_MODEL_LOADING'; payload: boolean }
  | { type: 'SET_MODEL_LOADING_PROGRESS'; payload: number };

// Initial state
const initialState: AppState = {
  conversations: [],
  currentConversationId: null,
  models: [],
  selectedModelId: null,
  settings: {
    theme: 'light',
    maxContextLength: 2048,
    temperature: 0.7,
    topP: 0.9,
    topK: 40,
    repeatPenalty: 1.1,
    adFrequency: 'medium',
    isPremium: false,
    autoDownloadOnWifi: true,
    maxStorageGB: 10,
  },
  isLoading: false,
  error: null,
  isModelLoading: false,
  modelLoadingProgress: 0,
};

// Reducer function
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CONVERSATIONS':
      return {
        ...state,
        conversations: action.payload,
      };

    case 'ADD_CONVERSATION':
      return {
        ...state,
        conversations: [...state.conversations, action.payload],
      };

    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.payload.id
            ? { ...conv, ...action.payload.conversation }
            : conv
        ),
      };

    case 'DELETE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.filter(conv => conv.id !== action.payload),
        currentConversationId: state.currentConversationId === action.payload 
          ? null 
          : state.currentConversationId,
      };

    case 'SET_CURRENT_CONVERSATION':
      return {
        ...state,
        currentConversationId: action.payload,
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.payload.conversationId
            ? {
                ...conv,
                messages: [...conv.messages, action.payload.message],
                updatedAt: new Date(),
              }
            : conv
        ),
      };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.payload.conversationId
            ? {
                ...conv,
                messages: conv.messages.map(msg =>
                  msg._id.toString() === action.payload.messageId
                    ? { ...msg, ...action.payload.message }
                    : msg
                ),
                updatedAt: new Date(),
              }
            : conv
        ),
      };

    case 'SET_MODELS':
      return {
        ...state,
        models: action.payload,
      };

    case 'UPDATE_MODEL':
      return {
        ...state,
        models: state.models.map(model =>
          model.id === action.payload.id
            ? { ...model, ...action.payload.model }
            : model
        ),
      };

    case 'SET_SELECTED_MODEL':
      return {
        ...state,
        selectedModelId: action.payload,
      };

    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'SET_MODEL_LOADING':
      return {
        ...state,
        isModelLoading: action.payload,
      };

    case 'SET_MODEL_LOADING_PROGRESS':
      return {
        ...state,
        modelLoadingProgress: action.payload,
      };

    default:
      return state;
  }
}

// Context creation
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Utility hooks for specific parts of the state
export const useConversations = () => {
  const { state, dispatch } = useAppContext();
  return {
    conversations: state.conversations,
    currentConversationId: state.currentConversationId,
    addConversation: (conversation: Conversation) =>
      dispatch({ type: 'ADD_CONVERSATION', payload: conversation }),
    updateConversation: (id: string, conversation: Partial<Conversation>) =>
      dispatch({ type: 'UPDATE_CONVERSATION', payload: { id, conversation } }),
    deleteConversation: (id: string) =>
      dispatch({ type: 'DELETE_CONVERSATION', payload: id }),
    setCurrentConversation: (id: string | null) =>
      dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: id }),
    addMessage: (conversationId: string, message: ChatMessage) =>
      dispatch({ type: 'ADD_MESSAGE', payload: { conversationId, message } }),
    updateMessage: (conversationId: string, messageId: string, message: Partial<ChatMessage>) =>
      dispatch({ type: 'UPDATE_MESSAGE', payload: { conversationId, messageId, message } }),
  };
};

export const useModels = () => {
  const { state, dispatch } = useAppContext();
  return {
    models: state.models,
    selectedModelId: state.selectedModelId,
    isModelLoading: state.isModelLoading,
    modelLoadingProgress: state.modelLoadingProgress,
    setModels: (models: LLMModel[]) =>
      dispatch({ type: 'SET_MODELS', payload: models }),
    updateModel: (id: string, model: Partial<LLMModel>) =>
      dispatch({ type: 'UPDATE_MODEL', payload: { id, model } }),
    setSelectedModel: (id: string | null) =>
      dispatch({ type: 'SET_SELECTED_MODEL', payload: id }),
    setModelLoading: (loading: boolean) =>
      dispatch({ type: 'SET_MODEL_LOADING', payload: loading }),
    setModelLoadingProgress: (progress: number) =>
      dispatch({ type: 'SET_MODEL_LOADING_PROGRESS', payload: progress }),
  };
};

export const useSettings = () => {
  const { state, dispatch } = useAppContext();
  return {
    settings: state.settings,
    updateSettings: (settings: Partial<AppSettings>) =>
      dispatch({ type: 'SET_SETTINGS', payload: settings }),
  };
};

export const useAppStatus = () => {
  const { state, dispatch } = useAppContext();
  return {
    isLoading: state.isLoading,
    error: state.error,
    setLoading: (loading: boolean) =>
      dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error: string | null) =>
      dispatch({ type: 'SET_ERROR', payload: error }),
  };
};