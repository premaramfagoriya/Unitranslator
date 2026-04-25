import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { Send, Hash, Users, Globe2, Sparkles, MessageSquare, Check, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Message, Conversation } from '@/lib/types';
import { useSocket } from '@/lib/socket-context';

export default function ChatRoom({ conversationId, conversationData, onBack }: { conversationId: string; conversationData?: Conversation; onBack?: () => void }) {
  const { data: session } = useSession();
  const { socket, isConnected: socketConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getConversationTitle = () => {
    if (!conversationData) return 'Chat';
    
    // If there are only 2 participants and one is the current user, show the other user's name
    if (conversationData.participants && conversationData.participants.length === 2) {
      const otherParticipant = conversationData.participants.find(
        p => p.user.id !== session?.user?.id
      );
      if (otherParticipant) {
        return otherParticipant.user.name || otherParticipant.user.email || 'User';
      }
    }
    
    // Otherwise use the conversation title
    return conversationData.title || 'Chat';
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
  ];

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`/api/messages?conversationId=${conversationId}`);
        setMessages(response.data || []);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
        toast.error('Failed to load messages');
      }
    };
    fetchMessages();
  }, [conversationId]);

  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit('join_room', conversationId);

    const handleReceiveMessage = (newMessage: Message) => {
      setMessages((prevMessages) => {
        if (prevMessages.some((msg) => msg.id === newMessage.id)) {
          return prevMessages;
        }
        return [...prevMessages, newMessage];
      });
    };

    const handleUserTyping = (data: { user: { name: string } }) => {
      setTypingUsers((prev) => {
        if (!prev.includes(data.user.name)) return [...prev, data.user.name];
        return prev;
      });
    };

    const handleUserStoppedTyping = (data: { user: { name: string } }) => {
      setTypingUsers((prev) => prev.filter((name) => name !== data.user.name));
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stopped_typing', handleUserStoppedTyping);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stopped_typing', handleUserStoppedTyping);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [socket, conversationId]);

  const markMessageAsRead = async (messageId: string) => {
    try {
      const response = await fetch('/api/messages/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId })
      });
      if (response.ok) {
        const updatedMessage = await response.json();
        setMessages(prev => prev.map(msg =>
          msg.id === messageId ? updatedMessage : msg
        ));
      }
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  };

  // Mark unread messages as read when they come into view
  useEffect(() => {
    const markUnreadMessages = async () => {
      const currentUserId = session?.user?.id;
      if (!currentUserId) return;

      const unreadMessages = messages.filter(msg =>
        msg.userId !== currentUserId && !msg.isReadByMe
      );

      for (const msg of unreadMessages) {
        await markMessageAsRead(msg.id);
      }
    };

    if (messages.length > 0) {
      markUnreadMessages();
    }
  }, [messages, session?.user?.id]);

  // Message status icon component
  const MessageStatusIcon = ({ message }: { message: Message }) => {
    if (message.userId !== session?.user?.id) return null;

    const getStatusIcon = () => {
      switch (message.status) {
        case 'read':
          return <CheckCheck className="w-4 h-4 text-blue-400" />;
        case 'delivered':
          return <Check className="w-4 h-4 text-gray-400" />;
        case 'sent':
        default:
          return <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />;
      }
    };

    return (
      <div className="ml-2 flex items-center">
        {getStatusIcon()}
      </div>
    );
  };

  // Read by information component
  const ReadByInfo = ({ message }: { message: Message }) => {
    if (!message.reads || message.reads.length === 0) return null;

    return (
      <div className="text-xs text-gray-500 mt-1 px-2">
        Read by {message.reads.length} {message.reads.length === 1 ? 'person' : 'people'}
        {message.reads.length <= 3 && (
          <div className="text-xs mt-1">
            {message.reads.map(r => (
              <div key={r.userId}>
                {r.userId.substring(0, 8)}... at {new Date(r.readAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post('/api/messages', {
        content: input,
        conversationId,
        targetLanguage: selectedLanguage || undefined,
      });
      const savedMessage = response.data;
      setMessages((prev) => [...prev, savedMessage]);
      setInput('');

      if (socket?.connected) {
        socket.emit('send_message', { ...savedMessage, conversationId });
        socket.emit('stop_typing', { conversationId, user: { name: session?.user?.name || 'User' } });
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);
      toast.error(error.response?.data?.error || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);

    if (session?.user && socket?.connected) {
      socket.emit('typing', { conversationId, user: { name: session?.user?.name || 'User' } });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket?.emit('stop_typing', { conversationId, user: { name: session?.user?.name || 'User' } });
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0A0B] text-white relative overflow-hidden ring-1 ring-white/10 rounded-3xl m-4 shadow-2xl backdrop-blur-xl">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[100px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full mix-blend-screen pointer-events-none" />

      {/* Header */}
      <div className="bg-black/40 backdrop-blur-md border-b border-white/10 p-5 px-6 shrink-0 relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition group">
              <svg className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
          )}
          <div className="w-10 h-10 bg-blue-500/10 rounded-xl border border-blue-500/20 flex items-center justify-center">
            <Hash className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-200 tracking-wide flex items-center gap-2">
              {getConversationTitle()} <Sparkles className="w-4 h-4 text-purple-400" />
            </h2>
            <p className="text-xs text-gray-400 font-medium tracking-wide flex items-center gap-1.5 mt-0.5">
              <Users className="w-3.5 h-3.5" />
              {socketConnected ? <span className="text-green-400">Connected</span> : <span className="text-red-400">Connecting...</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10 scrollbar-thin">
        {messages.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4"
          >
            <MessageSquare className="w-12 h-12 opacity-20" />
            <p>No messages yet. Start a conversation!</p>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isMine = session?.user?.id === msg.user?.id;
              const senderName = msg.user?.name || 'Unknown User';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`flex flex-col gap-1 w-full ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[11px] text-gray-500 px-2 font-medium">
                    {isMine ? 'You' : senderName} • {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                  
                  <div className={`max-w-[75%] md:max-w-[60%] p-4 rounded-2xl shadow-sm ${
                    isMine 
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-sm border border-blue-500' 
                      : 'bg-white/5 backdrop-blur-md text-gray-200 rounded-tl-sm border border-white/10'
                  }`}>
                    <div className="flex items-start justify-between">
                      <p className="text-sm leading-relaxed flex-1">{msg.content}</p>
                      <MessageStatusIcon message={msg} />
                    </div>
                    
                    {(msg.translations?.[selectedLanguage] || msg.translatedContent) && (
                      <div className={`mt-3 pt-3 border-t ${isMine ? 'border-blue-400/30' : 'border-white/10'}`}>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Globe2 className="w-3.5 h-3.5 opacity-70" />
                          <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">
                            {languages.find(l => l.code === selectedLanguage)?.name || msg.targetLanguage || 'Auto'} Translation
                          </span>
                        </div>
                        <p className={`text-sm italic font-medium leading-relaxed ${isMine ? 'text-blue-100' : 'text-gray-300'}`}>
                          {msg.translations?.[selectedLanguage] || msg.translatedContent}
                        </p>
                      </div>
                    )}
                  </div>
                  <ReadByInfo message={msg} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        {typingUsers.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-xs text-gray-400 italic px-2 pt-2"
          >
            <span className="flex gap-1.5 bg-white/5 py-2 px-3 rounded-2xl">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
            </span>
            {typingUsers.join(', ')} is typing...
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-black/40 backdrop-blur-md border-t border-white/10 p-5 shrink-0 relative z-10">
        <form onSubmit={handleSendMessage} className="flex gap-3 max-w-full">
          <div className="relative group">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="h-full bg-white/5 border border-white/10 hover:border-blue-500/50 text-gray-300 px-4 py-3 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition cursor-pointer text-sm font-medium pl-10"
            >
              <option value="" className="bg-gray-900">Auto Translate</option>
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-gray-900">{lang.name}</option>
              ))}
            </select>
            <Globe2 className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-400 transition" />
          </div>

          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Type your message..."
              className="w-full bg-white/5 border border-white/10 text-white placeholder:text-gray-600 px-5 py-3.5 rounded-xl focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-500/20 transition pr-14 shadow-inner"
              disabled={!socketConnected}
            />
            <button
              type="submit"
              disabled={loading || !input.trim() || !socketConnected}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white p-2 rounded-lg transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
