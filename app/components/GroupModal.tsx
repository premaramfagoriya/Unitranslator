import React, { useState } from 'react';
import { X, Users } from 'lucide-react';

interface UserContact {
  id: string;
  name: string;
  email: string;
}

interface GroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: UserContact[];
  onCreateGroup: (participantIds: string[], title: string) => void;
}

export default function GroupModal({ isOpen, onClose, contacts, onCreateGroup }: GroupModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [title, setTitle] = useState('');

  if (!isOpen) return null;

  const toggleContact = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    onCreateGroup(selectedIds, title || 'New Group Chat');
    setSelectedIds([]);
    setTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1c1c1e] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-black/20">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" /> Create Group Chat
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-5 space-y-4 flex-1 overflow-y-auto scrollbar-thin">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">Group Name</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Project Team, Family..." 
                className="w-full bg-black/40 border border-white/10 text-white placeholder:text-gray-600 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-500/20 transition text-sm"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 ml-1">Select Participants ({selectedIds.length} selected)</label>
              <div className="space-y-2">
                {contacts.map(contact => (
                  <label key={contact.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 cursor-pointer transition">
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(contact.id)}
                      onChange={() => toggleContact(contact.id)}
                      className="w-4 h-4 rounded border-gray-600 text-blue-500 focus:ring-blue-500/30 bg-black/50"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate">{contact.name || 'Unknown User'}</p>
                      <p className="text-xs text-gray-500 truncate">{contact.email}</p>
                    </div>
                  </label>
                ))}
                {contacts.length === 0 && <p className="text-sm text-gray-500 italic p-2">No contacts found.</p>}
              </div>
            </div>
          </div>
          
          <div className="p-5 border-t border-white/10 bg-black/20 shrink-0">
            <button 
              type="submit" 
              disabled={selectedIds.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4" /> Create Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
