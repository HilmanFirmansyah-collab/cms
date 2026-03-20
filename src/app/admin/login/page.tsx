'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
// Jalur import diperbaiki menjadi 3 tingkat (../../..)
import { supabase } from '../../../lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Fungsi canggih Supabase untuk mengecek kecocokan Email & Password
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setError('Akses Ditolak: Email atau Password tidak valid.');
      setIsLoading(false);
    } else if (data.user) {
      // Jika berhasil, langsung arahkan ke Dashboard Admin
      router.push('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      
      {/* Efek Latar Belakang CMS */}
      <div className="absolute inset-0 z-0 opacity-10">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-admin" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(249, 115, 22, 0.5)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-admin)" />
        </svg>
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-600/20 blur-[150px] rounded-full pointer-events-none"></div>

      {/* Kartu Login Glassmorphism */}
      <div className="relative z-10 w-full max-w-md p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 rounded-3xl shadow-2xl shadow-orange-900/20">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-950 border border-slate-700 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-inner">
            🔐
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Secure <span className="text-orange-400">Access</span></h1>
          <p className="text-sm text-slate-400">CMS Hilman Technology</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-sm p-4 rounded-xl mb-6 text-center animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-400 mb-2">Email Administrator</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition shadow-inner" 
              placeholder="admin@hilmantech.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-400 mb-2">Password Akses</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition shadow-inner" 
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full font-extrabold py-3.5 px-6 rounded-xl transition shadow-[0_0_20px_-5px_rgba(249,115,22,0.4)] flex justify-center items-center gap-2
              ${isLoading ? 'bg-orange-500/50 text-white cursor-wait' : 'bg-orange-500 hover:bg-orange-600 text-white hover:-translate-y-0.5'}
            `}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Otorisasi Masuk →'
            )}
          </button>
        </form>
      </div>

    </div>
  );
}