'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Globe, MessageSquare, Zap, ArrowRight, Sparkles } from "lucide-react";

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/dashboard');
    }
  }, [session, router]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white overflow-hidden relative font-sans">
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-purple-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-blue-600/20 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-cyan-500/20 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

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
            className="flex items-center gap-6"
          >
            <Link
              href="/login"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium py-2.5 px-6 rounded-full transition backdrop-blur-md"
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
          Real-time AI Translation is Live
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
          className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md mx-auto"
        >
          <Link
            href="/signup"
            className="group flex justify-center items-center gap-2 bg-white text-black hover:bg-gray-200 font-semibold py-4 px-8 rounded-full text-lg transition"
          >
            Start Chatting
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/translate"
            className="group flex justify-center items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-4 px-8 rounded-full text-lg backdrop-blur-md transition"
          >
            Try Guest Translator
          </Link>
        </motion.div>
      </main>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-6 border-t border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent">
              Engineered for Global Communication
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: MessageSquare,
                title: "Live Sockets Chat",
                desc: "Powered by custom WebSocket backbone sending native instant messages.",
                color: "text-blue-400",
                bg: "bg-blue-500/10"
              },
              {
                icon: Globe,
                title: "12+ Languages",
                desc: "Automatically translate inbound text to your localized format flawlessly.",
                color: "text-purple-400",
                bg: "bg-purple-500/10"
              },
              {
                icon: Zap,
                title: "Rapid Edge Runtime",
                desc: "Responses served globally under 50ms utilizing Next.js app topology.",
                color: "text-cyan-400",
                bg: "bg-cyan-500/10"
              }
            ].map((Feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-lg hover:bg-white/10 transition duration-300"
              >
                <div className={`w-14 h-14 ${Feature.bg} ${Feature.color} rounded-2xl flex items-center justify-center mb-6`}>
                  <Feature.icon className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">{Feature.title}</h4>
                <p className="text-gray-400 leading-relaxed">
                  {Feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center text-gray-500 py-10 border-t border-white/5 bg-black">
        <p>© 2024 UniTranslater SaaS. Designed with Next.js</p>
      </footer>
    </div>
  );
}
