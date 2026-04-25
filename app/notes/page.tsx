'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { Note } from '@/lib/types';
import { useSidebar } from '@/lib/sidebar-context';
import {
  Plus,
  Search,
  Pin,
  Tag,
  Edit3,
  Trash2,
  Save,
  X,
  BookOpen,
  Calendar,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isCollapsed } = useSidebar();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  // Form state for creating/editing
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated' && session?.user?.email) {
      fetchNotes();
    }
  }, [status, session?.user?.email, router]);

  const fetchNotes = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedTag) params.append('tag', selectedTag);

      const response = await fetch(`/api/notes?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setNotes(data);

        // Extract all unique tags
        const allTags: string[] = data.flatMap((note: Note) => note.tags || []);
        setAvailableTags([...new Set(allTags)]);
      }
    } catch (error) {
      console.error('Failed to fetch notes:', error);
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchNotes();
    }
  }, [searchQuery, selectedTag, status]);

  const handleCreateNote = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tags, isPinned })
      });

      if (response.ok) {
        const newNote = await response.json();
        setNotes(prev => [newNote, ...prev]);
        resetForm();
        setIsCreating(false);
        toast.success('Note created successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create note');
      }
    } catch (error) {
      console.error('Failed to create note:', error);
      toast.error('Failed to create note');
    }
  };

  const handleUpdateNote = async () => {
    if (!editingNote || !title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    try {
      const response = await fetch('/api/notes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingNote.id,
          title,
          content,
          tags,
          isPinned
        })
      });

      if (response.ok) {
        const updatedNote = await response.json();
        setNotes(prev => prev.map(note =>
          note.id === editingNote.id ? updatedNote : note
        ));
        resetForm();
        setEditingNote(null);
        toast.success('Note updated successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update note');
      }
    } catch (error) {
      console.error('Failed to update note:', error);
      toast.error('Failed to update note');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const response = await fetch(`/api/notes?id=${noteId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setNotes(prev => prev.filter(note => note.id !== noteId));
        toast.success('Note deleted successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete note');
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
      toast.error('Failed to delete note');
    }
  };

  const startEditing = (note: Note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags);
    setIsPinned(note.isPinned);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setTags([]);
    setIsPinned(false);
  };

  const cancelEdit = () => {
    setEditingNote(null);
    setIsCreating(false);
    resetForm();
  };

  const addTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags(prev => [...prev, tag]);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex h-screen bg-[#0A0A0B]">
        <Sidebar />
        <div className={`flex-1 flex items-center justify-center ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
          <div className="text-gray-400">Loading notes...</div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') return null;

  return (
    <div className="flex h-screen bg-[#0A0A0B]">
      <Sidebar />

      <div className={`flex-1 flex flex-col ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 lg:left-16 h-16 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-6 lg:px-8 z-30 ${isCollapsed ? '' : 'lg:left-64'}`}>
          <div className="flex-1">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-purple-400" />
              Notes
            </h2>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </header>

        {/* Main Content */}
        <div className="flex-1 mt-16 p-6">
          {/* Search and Filter */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition"
              />
            </div>
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="pl-9 pr-8 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition appearance-none"
              >
                <option value="">All Tags</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Create/Edit Form */}
          {(isCreating || editingNote) && (
            <div className="mb-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  {editingNote ? 'Edit Note' : 'Create New Note'}
                </h3>
                <button
                  onClick={cancelEdit}
                  className="text-gray-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Note title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition"
                  />
                </div>

                <div>
                  <textarea
                    placeholder="Write your note content here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition resize-none"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {tags.map(tag => (
                      <span
                        key={tag}
                        className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full text-sm flex items-center gap-1"
                      >
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-red-400 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a tag..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const input = e.target as HTMLInputElement;
                          addTag(input.value.trim());
                          input.value = '';
                        }
                      }}
                      className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPinned"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded border-white/10 text-purple-600 focus:ring-purple-500"
                  />
                  <label htmlFor="isPinned" className="text-sm text-gray-300 flex items-center gap-1">
                    <Pin className="w-4 h-4" />
                    Pin this note
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={editingNote ? handleUpdateNote : handleCreateNote}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                  >
                    <Save className="w-4 h-4" />
                    {editingNote ? 'Update' : 'Create'} Note
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <div
                key={note.id}
                className={`bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4 hover:bg-white/10 transition group ${
                  note.isPinned ? 'ring-2 ring-purple-500/50' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {note.isPinned && <Pin className="w-4 h-4 text-purple-400 flex-shrink-0" />}
                      <h4 className="font-semibold text-white truncate">{note.title}</h4>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => startEditing(note)}
                      className="p-1 text-gray-400 hover:text-blue-400 transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="p-1 text-gray-400 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-gray-300 text-sm line-clamp-4 mb-3">
                  {note.content}
                </p>

                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {note.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                    {note.tags.length > 3 && (
                      <span className="text-gray-400 text-xs">
                        +{note.tags.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {notes.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <BookOpen className="w-12 h-12 opacity-20 mb-4" />
              <p className="text-lg mb-2">No notes yet</p>
              <p className="text-sm">Create your first note to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}