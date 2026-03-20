import Link from 'next/link';
import { supabase } from '../lib/supabase';

export const revalidate = 0;

export default async function Navbar() {
  const { data: settings } = await supabase
    .from('site_settings')
    .select('business_name, logo_url, primary_color')
    .limit(1)
    .single();

  const businessName = settings?.business_name || 'Hilman Technology';
  const logoUrl = settings?.logo_url || null;
  const primaryColor = settings?.primary_color || '#f97316';

  return (
    <nav className="fixed w-full z-50 top-0 transition-all duration-300 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="shrink-0 flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={businessName} className="h-10 w-auto object-contain group-hover:scale-105 transition-transform" />
              ) : (
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold text-white shadow-lg"
                  style={{ backgroundColor: primaryColor }}
                >
                  {businessName.charAt(0)}
                </div>
              )}
              <span className="font-extrabold text-xl tracking-tight text-white group-hover:opacity-80 transition-opacity">
                {businessName}
              </span>
            </Link>
          </div>

          <div className="hidden md:flex space-x-8 items-center">
            <Link href="/" className="text-slate-300 hover:text-white font-medium transition-colors">Beranda</Link>
            <Link href="/store" className="text-slate-300 hover:text-white font-medium transition-colors">Store</Link>
            <Link href="/portfolio" className="text-slate-300 hover:text-white font-medium transition-colors">Portofolio</Link>
            <Link href="/blog" className="text-slate-300 hover:text-white font-medium transition-colors">Blog</Link>
            
            <Link 
              href="/admin/login" 
              className="px-5 py-2 rounded-full text-white font-bold transition-all hover:-translate-y-0.5 shadow-lg"
              style={{ backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}40` }}
            >
              CMS Login
            </Link>
          </div>

        </div>
      </div>
    </nav>
  );
}