'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import ChatRoom from '@/app/components/ChatRoom';
import Sidebar from '@/app/components/Sidebar';
import GroupModal from '@/app/components/GroupModal';
import { MessageSquare, Users, Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Conversation } from '@/lib/types';
import { useSidebar } from '@/lib/sidebar-context';

interface UserContact {
  id: string;
  name: string;
  email: string;
}

export default function ChatPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isCollapsed } = useSidebar();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [contacts, setContacts] = useState<UserContact[]>([]);
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts'>('chats');
  
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserContact[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated' && session?.user?.email) {
      // Ensure user is created in database
      const ensureAndFetch = async () => {
        try {
          await fetch('/api/auth/ensure-user', {
            method: 'POST'
          });
          // Add small delay then fetch
          setTimeout(() => {
            fetchConversations();
            fetchContacts();
          }, 300);
        } catch (error) {
          console.error('Error ensuring user:', error);
          // Still try to fetch even if ensure-user fails
          fetchConversations();
          fetchContacts();
        }
      };
      ensureAndFetch();
    }
  }, [status, session?.user?.email, router]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/conversations');
      console.log('Fetched conversations:', response.data);
      setConversations(response.data || []);
      setLoading(false);
    } catch (error: any) {
      console.error('Failed to fetch conversations:', error);
      console.error('Error details:', {
        status: error?.response?.status,
        message: error?.message,
        data: error?.response?.data
      });
      // Only show error if it's not a 404 or auth error
      if (error.response?.status !== 404) {
        toast.error('Failed to load conversations');
      }
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await axios.get('/api/users');
      console.log('Fetched contacts:', response.data);
      setContacts(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch contacts:', error);
      console.error('Error details:', {
        status: error?.response?.status,
        message: error?.message,
        data: error?.response?.data
      });
      // Only show error if it's not a 404 or auth error
      if (error.response?.status !== 404) {
        toast.error('Failed to load contacts');
      }
    }
  };

  const handleNewConversation = async (participantId?: string, contactName?: string, participantIds?: string[], groupTitle?: string) => {
    try {
      const title = groupTitle || (contactName ? `${contactName}` : 'New Conversation');
      console.log('Creating conversation:', { title, participantId, participantIds });
      
      const response = await axios.post('/api/conversations', {
        title,
        participantId: participantIds ? undefined : participantId,
        participantIds
      });
      
      console.log('Conversation created successfully:', response.data);
      await fetchConversations();
      setSelectedConversation(response.data);
      setActiveTab('chats');
      setSearchQuery('');
      setSearchResults([]);
      setIsGroupModalOpen(false);
      toast.success('Conversation created!');
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      
      // Provide detailed error info
      const errorMessage = error?.response?.data?.error || 
                          error?.message || 
                          'Failed to create conversation';
      
      console.error('Error details:', {
        status: error?.response?.status,
        message: error?.message,
        data: error?.response?.data
      });
      
      toast.error(errorMessage);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await axios.get(`/api/users/search?q=${encodeURIComponent(query)}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Search failed:', error);
      toast.error('Failed to search users');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  if (status === 'loading' || loading) return <div className="text-center text-gray-400 mt-8">Loading...</div>;

  return (
    <div className="flex h-screen bg-[#0A0A0B]">
      <Sidebar />

      {/* Chat Container */}
      <div className={`flex-1 flex flex-col ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 lg:left-16 h-16 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-6 lg:px-8 z-30 mt-0 ${isCollapsed ? '' : 'lg:left-64'}`}>
          <div className="flex-1">
            <h2 className="text-xl font-bold">Chat</h2>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex mt-16 lg:ml-0 overflow-hidden relative">
          {/* Chat List Sidebar - Mobile/Tablet */}
          <div className={`${selectedConversation ? 'hidden lg:flex' : 'flex'} w-full lg:w-80 bg-white/5 border-r border-white/10 flex-col backdrop-blur-xl h-full`}>
            <div className="flex p-3 gap-2 border-b border-white/10">
              <button
                onClick={() => setActiveTab('chats')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition ${activeTab === 'chats' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:bg-white/5'}`}
              >
                <MessageSquare className="w-4 h-4" /> Chats
              </button>
              <button
                onClick={() => setActiveTab('contacts')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition ${activeTab === 'contacts' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:bg-white/5'}`}
              >
                <Users className="w-4 h-4" /> Contacts
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
              {activeTab === 'chats' ? (
                <>
                  <button
                    onClick={() => setIsGroupModalOpen(true)}
                    className="w-full text-left p-3 rounded-xl border border-dashed border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 text-blue-400 text-sm font-medium flex items-center gap-2 transition mb-2"
                  >
                    <Plus className="w-4 h-4" /> New Group
                  </button>
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv)}
                      className={`w-full text-left p-4 rounded-xl transition border relative ${
                        selectedConversation?.id === conv.id ? 'bg-blue-600/10 border-blue-500/30' : 'border-transparent hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium truncate ${selectedConversation?.id === conv.id ? 'text-blue-400' : 'text-gray-200'}`}>
                            {conv.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {conv.lastMessage ? (
                              <>
                                <span className="truncate block">
                                  {conv.lastMessage.senderName}: {conv.lastMessage.content}
                                </span>
                                <span className="text-xs opacity-70">
                                  {new Date(conv.lastMessage.createdAt).toLocaleDateString()}
                                </span>
                              </>
                            ) : (
                              new Date(conv.updatedAt).toLocaleDateString()
                            )}
                          </p>
                        </div>
                        {conv.unreadCount > 0 && (
                          <div className="ml-2 flex-shrink-0">
                            <div className="bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                              {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                            </div>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                  {conversations.length === 0 && <p className="text-xs text-center text-gray-500 mt-4">No conversations yet.</p>}
                </>
              ) : (
                <>
                  <div className="relative mb-3">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Search by email..."
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full pl-9 pr-8 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:bg-blue-500/5 transition"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {searchQuery ? (
                    <>
                      {isSearching ? (
                        <p className="text-xs text-center text-gray-500 mt-4">Searching...</p>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((result) => (
                          <button
                            key={result.id}
                            onClick={() => handleNewConversation(result.id, result.name || result.email)}
                            className="w-full text-left p-4 rounded-xl transition border border-transparent hover:bg-white/5 hover:border-white/10 flex items-center gap-3"
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {(result.name || result.email || '?')[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-200 truncate">{result.name || 'Unknown User'}</p>
                              <p className="text-xs text-gray-500 truncate">{result.email}</p>
                            </div>
                          </button>
                        ))
                      ) : (
                        <p className="text-xs text-center text-gray-500 mt-4">No users found.</p>
                      )}
                    </>
                  ) : (
                    <>
                      {contacts.map((contact) => (
                        <button
                          key={contact.id}
                          onClick={() => handleNewConversation(contact.id, contact.name || contact.email)}
                          className="w-full text-left p-4 rounded-xl transition border border-transparent hover:bg-white/5 hover:border-white/10 flex items-center gap-3"
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {(contact.name || contact.email || '?')[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-200 truncate">{contact.name || 'Unknown User'}</p>
                            <p className="text-xs text-gray-500 truncate">{contact.email}</p>
                          </div>
                        </button>
                      ))}
                      {contacts.length === 0 && <p className="text-xs text-center text-gray-500 mt-4">No other users found. Search by email to find and connect with users.</p>}
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className={`${selectedConversation ? 'flex' : 'hidden lg:flex'} flex-1 relative flex-col h-full w-full`}>
            {selectedConversation ? (
              <ChatRoom conversationId={selectedConversation.id} conversationData={selectedConversation} onBack={() => setSelectedConversation(null)} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 relative">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="text-center z-10">
                  <MessageSquare className="w-16 h-16 opacity-20 mx-auto mb-6" />
                  <p className="text-2xl font-light text-gray-300 mb-2">Welcome to Chat</p>
                  <p className="text-sm">Select a contact or open a chat to start translating in real-time.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <GroupModal 
        isOpen={isGroupModalOpen} 
        onClose={() => setIsGroupModalOpen(false)} 
        contacts={contacts} 
        onCreateGroup={(ids, title) => handleNewConversation(undefined, undefined, ids, title)} 
      />
    </div>
  );
}
