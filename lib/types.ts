export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  messages?: Message[];
  participants?: Array<{
    id: string;
    conversationId: string;
    userId: string;
    languagePreference: string;
    user: User;
  }>;
  user?: User;

  // New fields for unread tracking
  unreadCount: number;
  lastMessage?: {
    id: string;
    content: string;
    createdAt: string;
    senderName: string;
    senderId: string;
    status: string;
  };
}

export interface Message {
  id: string;
  content: string;
  translatedContent?: string;
  targetLanguage?: string;
  translations?: Record<string, string>;
  conversationId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;

  // New fields for chat features
  status: 'sent' | 'delivered' | 'read';
  deliveredAt?: string;
  readBy?: Record<string, string>;
  reads: Array<{
    userId: string;
    readAt: string;
  }>;
  isReadByMe: boolean;
  readCount: number;
  totalReaders: Array<{
    userId: string;
    readAt: string;
  }>;
}

export interface ConversationParticipant {
  id: string;
  conversationId: string;
  userId: string;
  languagePreference: string;
  user?: User;
}

export interface TranslationResult {
  original: string;
  translated: string;
  targetLanguage: string;
  sourceLanguage: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  user?: User;
}
