import Link from 'next/link';
import { supabase } from '../lib/supabase';

export const revalidate = 0;

export default async function Footer() {
  const { data: settings } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .single();

  const businessName = settings?.business_name || 'Hilman Technology';
  const description = settings?.business_description || 'Solusi teknologi terpadu untuk bisnis Anda.';
  const whatsapp = settings?.whatsapp_number || '6281234567890';
  const address = settings?.address || 'Jakarta, Indonesia';
  const primaryColor = settings?.primary_color || '#f97316';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 pt-16 pb-8 border-t border-slate-800 relative overflow-hidden">
      {/* Efek Cahaya Footer */}
      <div 
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-32 blur-[100px] opacity-20 pointer-events-none rounded-t-full"
        style={{ backgroundColor: primaryColor }}
      ></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Kolom 1: Identitas */}
          <div>
            <h3 className="text-2xl font-extrabold text-white mb-4 tracking-tight">{businessName}</h3>
            <p className="text-slate-400 mb-6 leading-relaxed">
              {description}
            </p>
            <div className="flex space-x-4">
              {/* Error style hover dihapus, diganti dengan kelas Tailwind biasa */}
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white transition-colors">
                📱
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white transition-colors">
                ✉️
              </a>
            </div>
          </div>

          {/* Kolom 2: Tautan Pintas */}
          <div>
            <h4 className="text-lg font-bold text-white mb-4">Tautan Pintas</h4>
            <ul className="space-y-3">
              <li><Link href="/" className="text-slate-400 hover:text-white transition-colors">Beranda</Link></li>
              <li><Link href="/store" className="text-slate-400 hover:text-white transition-colors">Store / Layanan</Link></li>
              <li><Link href="/portfolio" className="text-slate-400 hover:text-white transition-colors">Karya & Portofolio</Link></li>
              <li><Link href="/blog" className="text-slate-400 hover:text-white transition-colors">Pusat Wawasan (Blog)</Link></li>
            </ul>
          </div>

          {/* Kolom 3: Kontak */}
          <div>
            <h4 className="text-lg font-bold text-white mb-4">Hubungi Kami</h4>
            <ul className="space-y-4 text-slate-400">
              <li className="flex items-start gap-3">
                <span className="mt-1" style={{ color: primaryColor }}>📍</span>
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-3">
                <span style={{ color: primaryColor }}>💬</span>
                <span>+{whatsapp}</span>
              </li>
            </ul>
          </div>
          
        </div>

        <div className="border-t border-slate-800/50 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            © {currentYear} {businessName}. Hak cipta dilindungi.
          </p>
          <p className="text-slate-600 text-xs font-mono">
            Powered by <span className="font-bold text-slate-400">Kang Hilman CMS Platform</span>
          </p>
        </div>
      </div>
    </footer>
  );
}