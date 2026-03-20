'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
// 1. Jalur import diperbaiki menjadi 3 tingkat (../../..)
import { supabase } from '../../../lib/supabase';

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    products: 0,
    portfolios: 0,
    posts: 0
  });

  useEffect(() => {
    const checkAuthAndFetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/admin/login');
        return;
      }

      try {
        const [productsRes, portfoliosRes, postsRes] = await Promise.all([
          supabase.from('products').select('*', { count: 'exact', head: true }),
          supabase.from('portfolios').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true })
        ]);

        setStats({
          products: productsRes.count || 0,
          portfolios: portfoliosRes.count || 0,
          posts: postsRes.count || 0
        });
      } catch (error) {
        console.error("Gagal mengambil statistik:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndFetchData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden font-sans">
      
      {/* 2. Konflik Tailwind diperbaiki: 'flex' bawaan dihapus, gunakan 'hidden md:flex flex-col' */}
      <aside className="w-72 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 hidden md:flex flex-col z-20">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            CMS <span className="text-orange-500">Panel</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Hilman Technology</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 bg-orange-500/10 text-orange-400 rounded-xl font-bold border border-orange-500/20 transition-all">
            <span>📊</span> Dashboard
          </Link>
          <Link href="/admin/products" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>📦</span> Kelola Store
          </Link>
          <Link href="/admin/portfolios" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>🚀</span> Kelola Portofolio
          </Link>
          <Link href="/admin/posts" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>📝</span> Kelola Blog
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-bold transition-all"
          >
            <span>🚪</span> Keluar Sesi
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 blur-[150px] rounded-full pointer-events-none z-0"></div>

        <header className="p-8 relative z-10 flex justify-between items-center border-b border-slate-800/50 bg-slate-900/20 backdrop-blur-sm">
          <div>
            <h1 className="text-3xl font-bold text-white">Selamat Datang, Komandan!</h1>
            <p className="text-slate-400 mt-1">Ini adalah ringkasan operasional website Anda hari ini.</p>
          </div>
          <Link href="/" target="_blank" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-lg transition shadow-sm border border-slate-700 flex items-center gap-2">
            Lihat Web Publik <span>↗</span>
          </Link>
        </header>

        <div className="p-8 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-lg flex items-center gap-6">
              <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center text-3xl border border-blue-500/30">📦</div>
              <div>
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Total Produk</p>
                <p className="text-3xl font-extrabold text-white">{stats.products}</p>
              </div>
            </div>

            <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-lg flex items-center gap-6">
              <div className="w-16 h-16 bg-orange-500/20 text-orange-400 rounded-xl flex items-center justify-center text-3xl border border-orange-500/30">🚀</div>
              <div>
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Portofolio</p>
                <p className="text-3xl font-extrabold text-white">{stats.portfolios}</p>
              </div>
            </div>

            <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-lg flex items-center gap-6">
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-xl flex items-center justify-center text-3xl border border-green-500/30">📝</div>
              <div>
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Artikel Blog</p>
                <p className="text-3xl font-extrabold text-white">{stats.posts}</p>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-white mb-6">Aksi Cepat</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link href="/admin/products" className="bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 p-4 rounded-xl text-center font-bold text-slate-300 hover:text-white transition">
              + Tambah Produk Baru
            </Link>
            <Link href="/admin/portfolios" className="bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 p-4 rounded-xl text-center font-bold text-slate-300 hover:text-white transition">
              + Upload Portofolio
            </Link>
            <Link href="/admin/posts" className="bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 p-4 rounded-xl text-center font-bold text-slate-300 hover:text-white transition">
              + Tulis Artikel
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}