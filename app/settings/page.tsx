'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { User, Bell, Lock, Palette, LogOut, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useSidebar } from '@/lib/sidebar-context';

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { isCollapsed } = useSidebar();
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    notifications: true,
    darkMode: true,
    defaultLanguage: 'en',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Save preferences to local storage for now
      localStorage.setItem('userPreferences', JSON.stringify(preferences));
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: '/' });
  };

  if (status === 'loading') {
    return (
      <div className="flex h-screen bg-[#0A0A0B]">
        <Sidebar />
        <div className={`flex-1 flex items-center justify-center ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
          <div className="text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') return null;

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white">
      <Sidebar />

      {/* Background Gradient */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

      {/* Main Content */}
      <main className={`flex-1 flex flex-col overflow-auto ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 lg:left-16 h-20 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-6 lg:px-8 z-30 ${isCollapsed ? '' : 'lg:left-64'}`}>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-gray-400 text-sm">Manage your account and preferences</p>
          </div>
        </header>

        {/* Content */}
        <div className="pt-24 pb-12 px-4 lg:px-8 flex-1">
          <div className="max-w-4xl mx-auto space-y-8 relative z-10">
            {/* Account Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <User className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold">Account Information</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-400 block mb-2">Name</label>
                  <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-gray-300">
                    {session?.user?.name || 'Not set'}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-400 block mb-2">Email</label>
                  <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-gray-300">
                    {session?.user?.email || 'Not set'}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Preferences Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <Palette className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold">Preferences</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-400 block mb-2">Default Language</label>
                  <select
                    value={preferences.defaultLanguage}
                    onChange={(e) => setPreferences({ ...preferences, defaultLanguage: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="it">Italian</option>
                    <option value="pt">Portuguese</option>
                    <option value="ru">Russian</option>
                    <option value="ja">Japanese</option>
                    <option value="ko">Korean</option>
                    <option value="zh">Chinese</option>
                  </select>
                </div>
              </div>
            </motion.div>

            {/* Notifications Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-6 h-6 text-cyan-400" />
                <h2 className="text-xl font-bold">Notifications</h2>
              </div>

              <div className="space-y-4">
                <label className="flex items-center p-4 bg-black/30 border border-white/10 rounded-xl hover:border-white/20 transition cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.notifications}
                    onChange={(e) => setPreferences({ ...preferences, notifications: e.target.checked })}
                    className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                  />
                  <span className="ml-3 text-gray-300">Enable notifications</span>
                  <span className="ml-auto text-sm text-gray-500">Messages, updates, and more</span>
                </label>
              </div>
            </motion.div>

            {/* Security Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <Lock className="w-6 h-6 text-red-400" />
                <h2 className="text-xl font-bold">Security</h2>
              </div>

              <div className="space-y-3">
                <button className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium py-3 px-4 rounded-xl transition">
                  Change Password
                </button>
                <button className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium py-3 px-4 rounded-xl transition">
                  Two-Factor Authentication
                </button>
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex gap-4 pt-6"
            >
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
