'use client';

import { useSession, signIn } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import Sidebar from '@/app/components/Sidebar';
import { Globe, MessageSquare, Zap, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSidebar } from '@/lib/sidebar-context';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const { isCollapsed } = useSidebar();
  const [stats, setStats] = useState({
    totalTranslations: 0,
    activeConversations: 0,
    languagesUsed: 0,
    totalConversations: 0,
    totalNotes: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (session?.user?.id) {
        try {
          const response = await axios.get('/api/dashboard/stats');
          setStats(response.data);
        } catch (error) {
          console.error('Failed to fetch dashboard stats:', error);
          // Keep default values if fetch fails
        } finally {
          setLoadingStats(false);
        }
      }
    };

    fetchStats();
  }, [session?.user?.id]);

  // Ensure user is created in database when they log in
  useEffect(() => {
    if (session?.user?.email) {
      const ensureUser = async () => {
        try {
          await fetch('/api/auth/ensure-user', {
            method: 'POST'
          });
        } catch (error) {
          console.error('Failed to ensure user:', error);
        }
      };
      ensureUser();
    }
  }, [session?.user?.email]);

  const features = [
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Real-time Translation',
      description: 'Translate text instantly in conversations with AI-powered accuracy',
      href: '/translate',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: 'Live Chat',
      description: 'Chat with other users in real-time with automatic translation',
      href: '/chat',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Fast & Reliable',
      description: 'Lightning-fast processing with 99.9% uptime guarantee',
      href: '#',
      color: 'from-orange-500 to-red-500',
    },
  ];

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-white overflow-hidden relative font-sans">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-purple-600/30 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-blue-600/20 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

        {/* Navigation */}
        <nav className="fixed w-full z-50 top-0 border-b border-white/5 bg-black/20 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <Sparkles className="w-6 h-6 text-purple-500" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                UniTranslater
              </h1>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4"
            >
              <button
                onClick={() => signIn()}
                className="text-gray-300 hover:text-white transition font-medium px-4 py-2 rounded-lg hover:bg-white/5"
              >
                Sign In
              </button>
              <Link
                href="/signup"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-2.5 px-6 rounded-full transition backdrop-blur-md shadow-lg"
              >
                Get Started
              </Link>
            </motion.div>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 max-w-7xl mx-auto flex flex-col items-center text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-sm font-medium mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
            </span>
            Real-time AI Translation
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight mb-8"
          >
            Break Language <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400">
              Barriers Instantly
            </span>
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-2xl text-gray-400 mb-12 max-w-3xl leading-relaxed"
          >
            Experience seamless, instantaneous translation. Chat natively with anybody globally, and watch messages convert precisely in real-time.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 mb-16"
          >
            <button
              onClick={() => signIn()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-full transition shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              Sign In to Start
            </button>
            <Link
              href="/signup"
              className="border-2 border-purple-500 text-purple-300 hover:text-white hover:bg-purple-500/10 font-bold py-4 px-8 rounded-full transition"
            >
              Create Free Account
            </Link>
          </motion.div>

          {/* Features Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md hover:border-white/20 hover:bg-white/10 transition group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} p-3 mb-4 group-hover:scale-110 transition`}>
                  <div className="text-white">{feature.icon}</div>
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">{feature.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </main>
      </div>
    );
  }

  // Authenticated User Dashboard
  return (
    <div className="flex h-screen bg-[#0A0A0B]">
      <Sidebar />
      <main className={`flex-1 overflow-auto ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 lg:left-16 h-20 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-8 z-30 ${isCollapsed ? '' : 'lg:left-64'}`}>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Welcome back, {session.user.name || 'User'}</h1>
            <p className="text-gray-400 text-sm">Manage your translations and conversations</p>
          </div>
        </header>

        {/* Content */}
        <div className="pt-24 pb-12 px-8">
          <div className="max-w-7xl mx-auto">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-6 rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600/20 to-blue-600/10 backdrop-blur-md"
              >
                <div className="flex items-center justify-between mb-4">
                  <Globe className="w-8 h-8 text-blue-400" />
                  <span className="text-sm text-gray-400">Total</span>
                </div>
                <p className="text-3xl font-bold">{loadingStats ? '...' : stats.totalTranslations.toLocaleString()}</p>
                <p className="text-gray-400 text-sm mt-2">Translations</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 rounded-2xl border border-white/10 bg-gradient-to-br from-purple-600/20 to-purple-600/10 backdrop-blur-md"
              >
                <div className="flex items-center justify-between mb-4">
                  <MessageSquare className="w-8 h-8 text-purple-400" />
                  <span className="text-sm text-gray-400">Active</span>
                </div>
                <p className="text-3xl font-bold">{loadingStats ? '...' : stats.activeConversations.toLocaleString()}</p>
                <p className="text-gray-400 text-sm mt-2">Conversations</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-6 rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-600/20 to-cyan-600/10 backdrop-blur-md"
              >
                <div className="flex items-center justify-between mb-4">
                  <Zap className="w-8 h-8 text-cyan-400" />
                  <span className="text-sm text-gray-400">This Month</span>
                </div>
                <p className="text-3xl font-bold">{loadingStats ? '...' : stats.languagesUsed.toLocaleString()}</p>
                <p className="text-gray-400 text-sm mt-2">Languages Used</p>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-8 rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md hover:border-white/20 hover:from-white/15 transition cursor-pointer group"
              >
                <Link href="/translate" className="block">
                  <Globe className="w-10 h-10 text-blue-400 mb-4 group-hover:scale-110 transition" />
                  <h3 className="text-xl font-bold mb-2">Start Translating</h3>
                  <p className="text-gray-400 mb-4">Translate text instantly with AI-powered accuracy</p>
                  <div className="flex items-center text-blue-400 font-semibold group-hover:translate-x-2 transition">
                    Get Started <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="p-8 rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md hover:border-white/20 hover:from-white/15 transition cursor-pointer group"
              >
                <Link href="/chat" className="block">
                  <MessageSquare className="w-10 h-10 text-purple-400 mb-4 group-hover:scale-110 transition" />
                  <h3 className="text-xl font-bold mb-2">Join Chat</h3>
                  <p className="text-gray-400 mb-4">Connect and chat with users worldwide instantly</p>
                  <div className="flex items-center text-purple-400 font-semibold group-hover:translate-x-2 transition">
                    Open Chat <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
