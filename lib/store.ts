'use client';

import { create } from 'zustand';

interface Message {
  id: string;
  content: string;
  translatedContent?: string;
  targetLanguage?: string;
  createdAt: string;
  user: {
    id: string;
    name?: string;
    email?: string;
  };
}

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

interface ChatStore {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  addMessage: (message: Message) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  conversations: [],
  currentConversation: null,
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  addMessage: (message) =>
    set((state) => {
      if (state.currentConversation) {
        return {
          currentConversation: {
            ...state.currentConversation,
            messages: [...state.currentConversation.messages, message]
          }
        };
      }
      return state;
    })
}));
