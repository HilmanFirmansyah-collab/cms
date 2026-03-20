import Link from 'next/link';
import { supabase } from '../lib/supabase';

// Mematikan cache agar perubahan di CMS langsung tampil di halaman depan
export const revalidate = 0;

interface Service {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export default async function Home() {
  // 1. Ambil Pengaturan Web (Warna, Teks Hero, Nama Bisnis)
  const { data: settings } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .single();

  // 2. Ambil Daftar Layanan yang Aktif
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  // Gunakan nilai default jika database kosong
  const businessName = settings?.business_name || 'Hilman Technology';
  const heroTitle = settings?.hero_title || 'Transformasi Digital Cerdas.';
  const heroSubtitle = settings?.hero_subtitle || 'Membangun ekosistem teknologi masa depan untuk bisnis Anda.';
  const primaryColor = settings?.primary_color || '#f97316';
  const whatsappNumber = settings?.whatsapp_number || '6281234567890';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      
      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 z-10 min-h-[90vh] flex flex-col justify-center items-center">
        
        {/* Dekorasi Cahaya Neon Dinamis mengikuti Primary Color */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-3xl h-96 blur-[150px] opacity-20 pointer-events-none rounded-full"
             style={{ backgroundColor: primaryColor }}></div>
        
        {/* Latar Belakang Kotak-Kotak (Grid) */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-slate-900/50 border border-slate-700/50 px-4 py-1.5 rounded-full text-sm mb-8 backdrop-blur-md shadow-xl" style={{ color: primaryColor }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: primaryColor }}></span>
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: primaryColor }}></span>
            </span>
            Selamat datang di {businessName}
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight mb-8 text-white leading-[1.1]">
            {/* Memecah judul menjadi dua bagian agar kata terakhir berwarna */}
            {heroTitle.split(' ').slice(0, -1).join(' ')}{' '}
            <span style={{ color: primaryColor }}>
              {heroTitle.split(' ').slice(-1)}
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            {heroSubtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Link 
              href={`https://wa.me/${whatsappNumber}`} 
              target="_blank"
              className="px-8 py-4 rounded-full text-white font-extrabold text-lg transition-all hover:-translate-y-1 hover:scale-105 shadow-2xl flex items-center gap-3"
              style={{ backgroundColor: primaryColor, boxShadow: `0 10px 40px -10px ${primaryColor}80` }}
            >
              Konsultasi Gratis Sekarang <span>→</span>
            </Link>
            <Link 
              href="/portfolio" 
              className="px-8 py-4 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-lg rounded-full transition-all backdrop-blur-sm"
            >
              Lihat Karya Kami
            </Link>
          </div>
        </div>
      </section>

      {/* --- SERVICES SECTION (DINAMIS DARI DATABASE) --- */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative z-10 bg-slate-950 border-t border-slate-900/50">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Layanan <span style={{ color: primaryColor }}>Unggulan</span> Kami</h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Berbagai solusi inovatif yang dirancang khusus untuk memenuhi kebutuhan unik bisnis dan personal Anda.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services && services.length > 0 ? (
              services.map((service: Service) => (
                <div key={service.id} className="group bg-slate-900/40 border border-slate-800 hover:border-slate-600 rounded-3xl p-8 backdrop-blur-sm transition-all hover:-translate-y-2 hover:shadow-2xl">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner transition-transform group-hover:scale-110 group-hover:rotate-3"
                    style={{ backgroundColor: `${primaryColor}15`, border: `1px solid ${primaryColor}30` }}
                  >
                    {service.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-slate-200 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-500">Layanan sedang dipersiapkan...</p>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* --- CALL TO ACTION (CTA) SECTION --- */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto bg-slate-900/60 border border-slate-800 rounded-4xl p-12 text-center backdrop-blur-xl relative overflow-hidden">
          {/* Efek Cahaya di Dalam Kotak CTA */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: `radial-gradient(circle at center, ${primaryColor}, transparent 70%)` }}></div>
          
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 relative z-10">Siap Untuk <span style={{ color: primaryColor }}>Mulai?</span></h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 relative z-10">
            Jangan biarkan bisnis Anda tertinggal. Mari berkolaborasi dan wujudkan ide brilian Anda bersama {businessName}.
          </p>
          <Link 
            href={`https://wa.me/${whatsappNumber}`} 
            target="_blank"
            className="inline-flex px-10 py-5 rounded-full text-white font-extrabold text-xl transition-all hover:scale-105 shadow-2xl relative z-10 items-center gap-3"
            style={{ backgroundColor: primaryColor }}
          >
            Hubungi Tim Kami <span>🚀</span>
          </Link>
        </div>
      </section>

    </div>
  );
}