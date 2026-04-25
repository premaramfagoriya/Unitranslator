'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import Sidebar from '@/app/components/Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeftRight, Sparkles, AlertCircle, Copy, Check, Volume2, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSidebar } from '@/lib/sidebar-context';

interface TranslationResult {
  original: string;
  translated: string;
  targetLanguage: string;
  sourceLanguage: string;
}

const languages = [
  { code: 'en', name: 'English', locale: 'en-US' },
  { code: 'es', name: 'Spanish', locale: 'es-ES' },
  { code: 'fr', name: 'French', locale: 'fr-FR' },
  { code: 'de', name: 'German', locale: 'de-DE' },
  { code: 'it', name: 'Italian', locale: 'it-IT' },
  { code: 'pt', name: 'Portuguese', locale: 'pt-PT' },
  { code: 'ru', name: 'Russian', locale: 'ru-RU' },
  { code: 'ja', name: 'Japanese', locale: 'ja-JP' },
  { code: 'ko', name: 'Korean', locale: 'ko-KR' },
  { code: 'zh', name: 'Chinese (Mandarin)', locale: 'zh-CN' },
  { code: 'hi', name: 'Hindi', locale: 'hi-IN' },
  { code: 'ar', name: 'Arabic', locale: 'ar-SA' },
  { code: 'th', name: 'Thai', locale: 'th-TH' },
  { code: 'tr', name: 'Turkish', locale: 'tr-TR' },
  { code: 'vi', name: 'Vietnamese', locale: 'vi-VN' },
  { code: 'pl', name: 'Polish', locale: 'pl-PL' },
  { code: 'sv', name: 'Swedish', locale: 'sv-SE' },
  { code: 'nl', name: 'Dutch', locale: 'nl-NL' },
  { code: 'el', name: 'Greek', locale: 'el-GR' },
  { code: 'uk', name: 'Ukrainian', locale: 'uk-UA' },
  { code: 'id', name: 'Indonesian', locale: 'id-ID' },
];

export default function TranslatePage() {
  const { data: session } = useSession();
  const { isCollapsed } = useSidebar();
  const [text, setText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speakingSource, setSpeakingSource] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState(false);

  const getLanguageLocale = (langCode: string): string => {
    const lang = languages.find(l => l.code === langCode);
    return lang?.locale || 'en-US';
  };

  const handleTextToSpeech = (textToSpeak: string, langCode: string, setSpeaking: (val: boolean) => void) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    if (!textToSpeak.trim()) {
      toast.error("No text to speak");
      return;
    }

    setSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = getLanguageLocale(langCode);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      toast.error("Failed to play audio");
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) {
      toast.error("Please enter text to translate");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/translate', {
        text,
        targetLanguage,
        sourceLanguage
      });
      setResult(response.data);
      toast.success("Translation complete!");
    } catch (error) {
      console.error('Translation failed:', error);
      toast.error("Failed to translate text. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    if (result) {
      setText(result.translated);
      setResult(null);
    }
  };

  const copyToClipboard = () => {
    if (result?.translated) {
      navigator.clipboard.writeText(result.translated);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Copied to clipboard!");
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white font-sans relative overflow-hidden">
      <Sidebar />

      {/* Background Gradients */}
      <div className="absolute top-1/2 left-1/4 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

      {/* Main Content */}
      <main className={`flex-1 flex flex-col overflow-auto ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 lg:left-16 h-20 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-6 lg:px-8 z-30 ${isCollapsed ? '' : 'lg:left-64'}`}>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Translator</h1>
            <p className="text-gray-400 text-sm">Translate text with AI-powered accuracy</p>
          </div>
        </header>

        {/* Content */}
        <div className="pt-24 pb-12 px-4 lg:px-8 flex-1">
          <div className="max-w-5xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10"
            >
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
                AI-Powered <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Translation</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                Instantly convert your text with native fluency. 20+ languages with text-to-speech support.
              </p>
            </motion.div>

            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative">
              
              {/* Controls */}
              <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
                <div className="flex-1 w-full relative">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Translate From</label>
                  <select
                    value={sourceLanguage}
                    onChange={(e) => setSourceLanguage(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white px-4 py-3.5 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-black/90">
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleSwapLanguages}
                  className="mt-6 md:mt-6 bg-white/5 hover:bg-white/15 border border-white/10 p-3.5 rounded-full transition-transform active:scale-95 group"
                >
                  <ArrowLeftRight className="w-5 h-5 text-blue-400 group-hover:rotate-180 transition duration-500" />
                </button>

                <div className="flex-1 w-full relative">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Translate To</label>
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white px-4 py-3.5 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-black/90">
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 relative">
                {/* Input Area */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Input Text</label>
                    <button
                      onClick={() => handleTextToSpeech(text, sourceLanguage, setSpeakingSource)}
                      disabled={!text.trim() || speakingSource}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-medium rounded-lg border border-blue-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {speakingSource ? (
                        <>
                          <Loader className="w-3.5 h-3.5 animate-spin" />
                          <span>Playing...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="relative flex-1">
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Type or paste your text here..."
                      className="w-full h-[250px] bg-black/30 border border-white/10 rounded-2xl p-5 text-lg text-gray-200 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition"
                    />
                  </div>
                  <button
                    onClick={handleTranslate}
                    disabled={loading || !text.trim()}
                    className="mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.2)] transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"/> Translating...
                      </span>
                    ) : (
                      <span>Translate Text</span>
                    )}
                  </button>
                </div>

                {/* Output Area */}
                <div className="flex flex-col h-full relative">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Translation</label>
                    <button
                      onClick={() => handleTextToSpeech(result?.translated || '', targetLanguage, setSpeakingTarget)}
                      disabled={!result?.translated || speakingTarget}
                      className="flex items-center gap-2 px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 text-xs font-medium rounded-lg border border-purple-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {speakingTarget ? (
                        <>
                          <Loader className="w-3.5 h-3.5 animate-spin" />
                          <span>Playing...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="w-full h-[250px] bg-white/5 border border-white/10 rounded-2xl p-5 text-lg overflow-y-auto relative z-10 group">
                    <AnimatePresence mode="wait">
                      {result ? (
                        <motion.div
                          key="result"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-white selection:bg-purple-500/30 leading-relaxed pb-8"
                        >
                          {result.translated}
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="empty"
                          className="h-full flex flex-col items-center justify-center text-gray-600 space-y-3"
                        >
                          <AlertCircle className="w-8 h-8 opacity-50" />
                          <p className="text-sm">Translation will appear here</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {result && (
                      <button 
                        onClick={copyToClipboard}
                        className="absolute bottom-4 right-4 bg-black/50 hover:bg-black p-2.5 rounded-lg border border-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300"
                      >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400 hover:text-white" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
