import { supabase } from '../../lib/supabase';

// Mematikan cache agar update portofolio langsung terlihat
export const revalidate = 0;

interface Portfolio {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  tech_stack: string[];
  image_url: string | null;
  client_name: string;
}

export default async function PortfolioPage() {
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans relative">
      
      {/* Background Decoration Futuristic */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-portfolio" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-portfolio)" />
        </svg>
      </div>

      <div className="absolute top-20 left-1/4 w-125 h-125 bg-blue-600/10 blur-[150px] rounded-full pointer-events-none"></div>

      {/* HEADER SECTION */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 z-10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-900/40 border border-blue-500/30 text-blue-300 px-4 py-1 rounded-full text-sm mb-6 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Showcase Inovasi
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-white">
            Karya & <span className="text-blue-500">Solusi Teruji</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-3xl mx-auto">
            Jejak rekam digital kami dalam membangun ekosistem teknologi pintar. Dari arsitektur mikrokontroler presisi hingga aplikasi lintas platform berskala industri.
          </p>
        </div>
      </section>

      {/* PORTFOLIO GRID SECTION */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 relative z-10 grow">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {portfolios && portfolios.length > 0 ? (
              portfolios.map((item: Portfolio) => (
                <div key={item.id} className="group relative rounded-4xl overflow-hidden bg-slate-800/40 border border-slate-700/60 shadow-2xl transition-all hover:border-blue-500/50 hover:-translate-y-2 backdrop-blur-md flex flex-col h-full">
                  
                  <div className="absolute inset-0 bg-linear-to-b from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                  
                  <div className="h-80 bg-slate-900/80 w-full relative overflow-hidden flex items-center justify-center border-b border-slate-800/80">
                    <div className="absolute inset-0 opacity-20 group-hover:scale-110 transition-transform duration-700">
                      <svg className="w-full h-full text-blue-500" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M0 100 C 20 0 50 0 100 100 Z" fill="currentColor"/>
                      </svg>
                    </div>

                    {item.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image_url} alt={item.title} className="object-cover w-full h-full relative z-10" />
                    ) : (
                      <span className="relative font-extrabold text-4xl text-blue-900/50 tracking-tight z-10 flex flex-col items-center gap-4">
                        <span className="text-6xl text-slate-700 group-hover:text-blue-500/50 transition-colors">🚀</span>
                        Preview Visual
                      </span>
                    )}
                  </div>
                  
                  <div className="p-8 relative z-10 flex flex-col grow">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-orange-400 uppercase tracking-wider bg-orange-950/60 border border-orange-700/50 px-3 py-1.5 rounded-full inline-block">
                        {item.category}
                      </span>
                      {item.client_name && (
                        <span className="text-sm text-slate-500 font-medium">
                          Klien: <span className="text-slate-300">{item.client_name}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-3xl font-extrabold text-white mb-4 tracking-tight group-hover:text-blue-400 transition-colors">{item.title}</h3>
                    <p className="text-slate-300 text-lg leading-relaxed mb-8 grow">
                      {item.description}
                    </p>
                    
                    <div>
                      <p className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">Teknologi yang Digunakan:</p>
                      <div className="flex flex-wrap gap-2.5">
                        {item.tech_stack?.map((tech: string, index: number) => (
                          <span key={index} className="text-sm font-semibold bg-blue-950/80 text-blue-300 px-4 py-2 rounded-xl border border-blue-800/80 shadow-sm shadow-blue-900/20">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-24 bg-slate-900/30 border border-slate-800 rounded-4xl">
                <div className="text-5xl mb-4">📂</div>
                <h3 className="text-2xl font-bold text-white mb-2">Arsip Sedang Disusun</h3>
                <p className="text-slate-400 text-lg">Modul portofolio belum memiliki data aktif untuk ditampilkan.</p>
              </div>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}