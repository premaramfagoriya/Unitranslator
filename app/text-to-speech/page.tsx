'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import { Volume2, Play, Square, Languages, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const languages = [
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'es-ES', name: 'Spanish (Spain)', flag: '🇪🇸' },
  { code: 'es-MX', name: 'Spanish (Mexico)', flag: '🇲🇽' },
  { code: 'fr-FR', name: 'French', flag: '🇫🇷' },
  { code: 'de-DE', name: 'German', flag: '🇩🇪' },
  { code: 'it-IT', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', flag: '🇧🇷' },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', flag: '🇵🇹' },
  { code: 'ru-RU', name: 'Russian', flag: '🇷🇺' },
  { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko-KR', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh-CN', name: 'Chinese (Mandarin)', flag: '🇨🇳' },
  { code: 'hi-IN', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ar-SA', name: 'Arabic', flag: '🇸🇦' },
  { code: 'nl-NL', name: 'Dutch', flag: '🇳🇱' },
  { code: 'sv-SE', name: 'Swedish', flag: '🇸🇪' },
  { code: 'da-DK', name: 'Danish', flag: '🇩🇰' },
  { code: 'no-NO', name: 'Norwegian', flag: '🇳🇴' },
  { code: 'fi-FI', name: 'Finnish', flag: '🇫🇮' },
];

export default function TextToSpeech() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    // Get selected text when page loads
    const selectedText = window.getSelection()?.toString();
    if (selectedText && selectedText.trim()) {
      setText(selectedText);
    }
  }, []);

  const handleTranslate = async () => {
    if (!text.trim()) return;

    setIsTranslating(true);
    try {
      const response = await axios.post('/api/translate', {
        text: text.trim(),
        targetLanguage: selectedLanguage.split('-')[0], // Get language code without region
        sourceLanguage: 'auto'
      });
      setTranslatedText(response.data.translated);
    } catch (error) {
      console.error('Translation failed:', error);
      setTranslatedText('Translation failed. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  const speakText = (textToSpeak: string) => {
    if (!textToSpeak.trim()) return;

    // Stop any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = selectedLanguage;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleSpeak = () => {
    const textToSpeak = translatedText || text;
    if (isSpeaking) {
      stopSpeech();
    } else {
      speakText(textToSpeak);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-white font-sans relative overflow-hidden">
      <Sidebar />

      {/* Background Gradients */}
      <div className="absolute top-1/2 left-1/4 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-auto lg:ml-64 transition-all duration-300">
        {/* Header */}
        <header className="fixed top-0 right-0 left-0 lg:left-64 h-20 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center px-8 z-30">
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Text to Speech</h1>
            <p className="text-gray-400 text-sm">Convert text to speech with translation support</p>
          </div>
        </header>

        {/* Content */}
        <div className="pt-24 pb-12 px-8 flex-1">
          <div className="max-w-5xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10"
            >
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
                Text to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Speech</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                Convert your text to natural-sounding speech with translation support in 20+ languages.
              </p>
            </motion.div>

            {/* Main Content */}
            <div className="space-y-6">
              {/* Language Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Languages className="w-5 h-5 text-blue-400" />
                  <h3 className="text-xl font-semibold text-white">Language Settings</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                      Target Language
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 text-white px-4 py-3.5 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    >
                      {languages.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-black/90">
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>

              {/* Text Input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
              >
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 block">
                  Input Text
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter text to translate and convert to speech..."
                  className="w-full h-[200px] px-4 py-3 bg-black/30 border border-white/10 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition"
                />
                <button
                  onClick={handleTranslate}
                  disabled={!text.trim() || isTranslating}
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center w-full md:w-auto"
                >
                  {isTranslating ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Translating...
                    </>
                  ) : (
                    <>
                      <Languages className="w-4 h-4" />
                      Translate
                    </>
                  )}
                </button>
              </motion.div>

              {/* Translation Output */}
              {translatedText && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
                >
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 block">
                    Translated Text
                  </label>
                  <p className="text-gray-300 leading-relaxed text-lg">{translatedText}</p>
                </motion.div>
              )}

              {/* Speech Controls */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-8">
                  <Volume2 className="w-5 h-5 text-blue-400" />
                  <h3 className="text-xl font-semibold text-white">Speech Controls</h3>
                </div>

                {/* Rate and Pitch Controls */}
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Speech Rate: <span className="text-blue-400">{rate.toFixed(1)}x</span>
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={rate}
                      onChange={(e) => setRate(parseFloat(e.target.value))}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-2">
                      <span>Slow</span>
                      <span>Fast</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Pitch: <span className="text-purple-400">{pitch.toFixed(1)}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={pitch}
                      onChange={(e) => setPitch(parseFloat(e.target.value))}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-2">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                  </div>
                </div>

                {/* Play/Stop Button */}
                <button
                  onClick={handleSpeak}
                  disabled={!text.trim() && !translatedText}
                  className="w-full px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:opacity-90 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold text-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-6 h-6" />
                      Stop Speech
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6" />
                      Speak Text
                    </>
                  )}
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}