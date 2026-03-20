import Link from 'next/link';
import { notFound } from 'next/navigation';
// 1. Jalur import diperbaiki
import { supabase } from '../../../lib/supabase';

export const revalidate = 0;

// 2. Interface Post dihapus agar tidak memunculkan warning ESLint

export default async function BlogPost({ params }: { params: { slug: string } }) {
  const { slug } = params;

  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (error || !post) {
    notFound();
  }

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200 font-sans relative">
      
      <div className="sticky top-20 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/blog" className="inline-flex items-center text-slate-400 hover:text-orange-400 transition-colors gap-2 font-medium group">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            Kembali ke Pusat Wawasan
          </Link>
        </div>
      </div>

      <article className="relative z-10 grow pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-12 mb-12">
          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-400">
            <span className="bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
              {formatDate(post.created_at)}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              {post.author}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight mb-10">
            {post.title}
          </h1>

          {/* 3. Diubah menjadi md:h-125 sesuai saran Tailwind */}
          <div className="w-full h-64 sm:h-96 md:h-125 bg-slate-900 rounded-4xl relative overflow-hidden border border-slate-800 shadow-2xl shadow-blue-900/20">
            {post.featured_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.featured_image} alt={post.title} className="object-cover w-full h-full" />
            ) : (
              <div className="absolute inset-0 bg-linear-to-br from-blue-900/40 to-slate-900 flex items-center justify-center">
                <span className="text-6xl opacity-30">📰</span>
              </div>
            )}
            <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent"></div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div 
            className="text-lg text-slate-300 leading-relaxed
              [&>p]:mb-6
              [&>h2]:text-3xl [&>h2]:font-bold [&>h2]:text-white [&>h2]:mb-4 [&>h2]:mt-12
              [&>h3]:text-2xl [&>h3]:font-bold [&>h3]:text-white [&>h3]:mb-3 [&>h3]:mt-8
              [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-6 [&>ul>li]:mb-2
              [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-6 [&>ol>li]:mb-2
              [&>a]:text-orange-400 [&>a]:font-semibold [&>a:hover]:underline [&>a]:transition-colors
              [&>blockquote]:border-l-4 [&>blockquote]:border-orange-500 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-slate-400 [&>blockquote]:mb-6 [&>blockquote]:bg-slate-900/50 [&>blockquote]:py-2 [&>blockquote]:rounded-r-lg
              [&>img]:rounded-2xl [&>img]:mb-6 [&>img]:border [&>img]:border-slate-800
              [&>strong]:text-white
            "
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-16 pt-8 border-t border-slate-800">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-900/30 text-blue-400 rounded-full flex items-center justify-center text-3xl mb-4 border border-blue-500/20">
              💡
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Butuh Solusi Teknologi Serupa?</h3>
            <p className="text-slate-400 mb-6 max-w-lg">
              Konsultasikan ide atau tantangan bisnis Anda bersama tim ahli Hilman Technology. Kami siap merancang arsitektur digital terbaik untuk Anda.
            </p>
            <Link href="https://wa.me/6281234567890" target="_blank" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl transition shadow-[0_0_20px_-5px_rgba(249,115,22,0.4)]">
              Konsultasi Gratis via WA
            </Link>
          </div>
        </div>

      </article>
    </div>
  );
}