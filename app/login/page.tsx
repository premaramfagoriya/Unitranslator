'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    
    try {
      setLoading(true);
      const result = await signIn('credentials', { 
        email, 
        password,
        redirect: false 
      });
      
      if (result?.error) {
        toast.error('Invalid email or password');
      } else if (result?.ok) {
        toast.success('Successfully logged in!');
        router.push('/chat');
      }
    } catch (err) {
      toast.error('Failed to sign in');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md absolute top-4 flex justify-between px-4">
        <Link href="/" className="text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl font-medium transition">
          &larr; Back Home
        </Link>
        <Link href="/translate" className="text-purple-600 bg-white hover:bg-gray-100 shadow-md px-4 py-2 rounded-xl font-bold transition">
          Try as Guest
        </Link>
      </div>

      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8 w-full max-w-md mt-12 border border-white/20">
        <h1 className="text-3xl font-bold text-center mb-2 text-black">
          Welcome Back
        </h1>
        <p className="text-center text-black mb-8">Login to your UniTranslater account</p>

        <div className="mb-6">
          <button
            onClick={() => signIn('google')}
            className="w-full bg-white hover:bg-gray-50 text-gray-800 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition border border-gray-200 shadow-sm"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-black font-medium">Or continue with</span>
          </div>
        </div>

        <form onSubmit={handleCredentialsSignIn} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-black mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition shadow-sm text-black placeholder-gray-500" 
              placeholder="you@example.com" 
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-black mb-1">Password</label>
            <input 
               type="password" 
               value={password}
               onChange={(e) => setPassword(e.target.value)}
               className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition shadow-sm text-black placeholder-gray-500" 
               placeholder="Enter your password" 
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center disabled:opacity-50 mt-6 shadow-lg shadow-blue-500/30 transition"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col items-center gap-3">
          <p className="text-center text-black text-sm">
            Don&apos;t have an account?{` `}
            <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-bold">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
