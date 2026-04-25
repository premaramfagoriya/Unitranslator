'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useSidebar } from '@/lib/sidebar-context';
import {
  Home,
  MessageSquare,
  Zap,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  Globe,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Volume2
} from 'lucide-react';

export default function Sidebar() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + '/');
  };

  const navigationItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home, description: 'Home' },
    { href: '/translate', label: 'Translator', icon: Globe, description: 'Translate text' },
    { href: '/chat', label: 'Chat', icon: MessageSquare, description: 'Real-time chat' },
    { href: '/text-to-speech', label: 'Text to Speech', icon: Volume2, description: 'Convert text to speech' },
    { href: '/notes', label: 'Notes', icon: BookOpen, description: 'Personal notes' },
    { href: '/settings', label: 'Settings', icon: Settings, description: 'Account settings' },
  ];

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: '/' });
  };

  if (!session?.user) return null;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Desktop Collapse Button */}
      {!isMobile && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex fixed top-4 left-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
        >
          {isCollapsed ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
        </button>
      )}

      {/* Mobile Overlay */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen overflow-hidden bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-900/95 border-r border-white/10 flex flex-col backdrop-blur-xl transition-all duration-300 z-40 ${
          isMobile
            ? (isOpen ? 'translate-x-0' : '-translate-x-full')
            : (isCollapsed ? 'w-16' : 'w-64')
        }`}
      >
        {/* Logo Section */}
        <div className={`p-6 border-b border-white/10 mt-12 lg:mt-0 ${isCollapsed && !isMobile ? 'px-4' : ''}`}>
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/50 transition">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {(!isCollapsed || isMobile) && (
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  UniTranslater
                </h1>
                <p className="text-xs text-gray-400">{session.user.name || 'User'}</p>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                  active
                    ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                } ${isCollapsed && !isMobile ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-5 h-5 transition ${active ? 'text-blue-400' : 'group-hover:text-blue-400'}`} />
                {(!isCollapsed || isMobile) && (
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500 group-hover:text-gray-400">{item.description}</p>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="border-t border-white/10 m-4" />

        {/* User Section */}
        <div className={`p-4 space-y-3 ${isCollapsed && !isMobile ? 'px-2' : ''}`}>
          {(!isCollapsed || isMobile) && (
            <div className="px-4 py-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xs text-gray-400">Account</p>
              <p className="text-sm font-medium text-white mt-1">{session.user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition border border-transparent hover:border-red-500/30 ${
              isCollapsed && !isMobile ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className={`w-5 h-5 ${isCollapsed && !isMobile ? '' : 'flex-shrink-0'}`} />
            {(!isCollapsed || isMobile) && (
              <span className="font-medium text-sm">Sign Out</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
