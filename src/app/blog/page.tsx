import Link from 'next/link';
import { supabase } from '../../lib/supabase';

// Mematikan cache agar artikel baru langsung muncul saat di-refresh
export const revalidate = 0;

// 'Cetakan' Tipe Data agar TypeScript aman
interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  featured_image: string | null;
  created_at: string;
}

export default async function BlogPage() {
  // Mengambil artikel dari Supabase (Hanya yang berstatus is_published = true)
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  // Fungsi untuk memformat tanggal (contoh: 20 Maret 2026)
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans relative">
      
      {/* Background Decoration Futuristic */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-blog" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-blog)" />
        </svg>
      </div>

      <div className="absolute top-0 right-0 w-125 h-125 bg-blue-900/20 blur-[150px] rounded-full pointer-events-none"></div>

      {/* HEADER SECTION */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 z-10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-900/40 border border-orange-500/30 text-orange-300 px-4 py-1 rounded-full text-sm mb-6 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            Pusat Pengetahuan
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-white">
            Wawasan <span className="text-orange-400">Teknologi</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Artikel, tutorial, dan pembaruan terbaru seputar pengembangan perangkat lunak, otomatisasi industri, dan masa depan IoT langsung dari tim ahli kami.
          </p>
        </div>
      </section>

      {/* BLOG GRID SECTION */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 relative z-10 grow">
        <div className="max-w-5xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {posts && posts.length > 0 ? (
              posts.map((post: Post) => (
                <article key={post.id} className="group relative bg-slate-800/40 border border-slate-700/60 rounded-4xl overflow-hidden shadow-xl hover:shadow-orange-900/20 transition-all hover:-translate-y-1 hover:border-orange-500/30 flex flex-col h-full backdrop-blur-md">
                  
                  {/* Tempat Gambar Thumbnail */}
                  <div className="h-56 bg-slate-900 relative overflow-hidden flex items-center justify-center border-b border-slate-800/80">
                    <div className="absolute inset-0 bg-linear-to-b from-transparent to-slate-900/90 z-10 pointer-events-none"></div>
                    {post.featured_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.featured_image} alt={post.title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <span className="text-6xl opacity-50 group-hover:scale-110 transition-transform duration-500">📰</span>
                    )}
                  </div>
                  
                  {/* Konten Artikel */}
                  <div className="p-8 relative z-20 flex flex-col grow -mt-10">
                    <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-400">
                      <span className="bg-slate-950 px-3 py-1 rounded-full border border-slate-700">
                        {formatDate(post.created_at)}
                      </span>
                      <span>Oleh <span className="text-orange-400">{post.author}</span></span>
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-4 group-hover:text-orange-400 transition-colors leading-snug">
                      {post.title}
                    </h2>
                    
                    {/* Render HTML Content dengan aman dan dibatasi (Line Clamp) */}
                    <div 
                      className="text-slate-400 leading-relaxed mb-8 grow line-clamp-3 text-sm"
                      dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                    
                    {/* Tombol Baca */}
                    <div className="mt-auto border-t border-slate-700/50 pt-6">
                      <Link href={`/blog/${post.slug}`} className="inline-flex items-center text-orange-400 font-bold hover:text-orange-300 transition-colors gap-2 group/link">
                        Baca Selengkapnya 
                        <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                      </Link>
                    </div>
                  </div>

                </article>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-slate-900/30 border border-slate-800 rounded-4xl">
                <div className="text-5xl mb-4">📝</div>
                <h3 className="text-2xl font-bold text-white mb-2">Belum Ada Publikasi</h3>
                <p className="text-slate-400 text-lg">Artikel dan wawasan terbaru sedang dalam proses penulisan.</p>
              </div>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}