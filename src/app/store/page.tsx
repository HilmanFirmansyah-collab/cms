// 1. Hapus import Link yang tidak terpakai
import { supabase } from '../../lib/supabase';
import AddToCartButton from '../../components/AddToCartButton';

export const revalidate = 0;

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string | null;
}

export default async function StorePage() {
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans relative">
      
      <div className="absolute inset-0 z-0 opacity-20">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-store" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(249, 115, 22, 0.1)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-store)" />
        </svg>
      </div>

      <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* HEADER STORE */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 z-10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-900/40 border border-orange-500/30 text-orange-300 px-4 py-1 rounded-full text-sm mb-6 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            Official Marketplace
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-white">
            Katalog <span className="text-orange-400">Teknologi</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Temukan perangkat keras IoT, modul otomatisasi industri, hingga solusi perangkat lunak keamanan (Security System) tercanggih untuk kebutuhan Anda.
          </p>
        </div>
      </section>

      {/* PRODUCT GRID - Ubah flex-grow menjadi grow */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 relative z-10 grow">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex justify-between items-center mb-10 border-b border-slate-800 pb-4">
            <p className="text-slate-400">Menampilkan <span className="font-bold text-white">{products?.length || 0}</span> produk</p>
            <div className="flex gap-4">
              <span className="text-sm text-slate-500 hidden sm:block">Kategori: Semua</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products && products.length > 0 ? (
              products.map((product: Product) => (
                <div key={product.id} className="relative group bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-orange-500/50 hover:shadow-[0_0_20px_-5px_rgba(249,115,22,0.2)] transition-all flex flex-col h-full backdrop-blur-sm">
                  
                  <div className="bg-slate-900/60 h-48 w-full rounded-xl mb-5 flex items-center justify-center border border-slate-800 relative overflow-hidden group-hover:border-slate-600 transition-colors">
                     {product.image_url ? (
                       /* Membungkam warning Next.js soal tag <img> */
                       // eslint-disable-next-line @next/next/no-img-element
                       <img src={product.image_url} alt={product.name} className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity" />
                     ) : (
                       <span className="text-5xl group-hover:scale-110 transition-transform duration-300">📦</span>
                     )}
                  </div>
                  
                  <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider bg-orange-950/60 border border-orange-700/50 px-3 py-1 rounded-full mb-3 inline-block w-fit">
                    {product.category}
                  </span>
                  
                  <h4 className="text-lg font-bold text-white mb-2 line-clamp-2 leading-snug">{product.name}</h4>
                  
                  {/* Ubah flex-grow menjadi grow */}
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2 leading-relaxed grow">
                    {product.description || 'Tidak ada deskripsi.'}
                  </p>
                  
                  <div className="mt-auto">
                    <p className="text-2xl text-blue-300 font-extrabold mb-4 tracking-tight">
                      Rp {new Intl.NumberFormat('id-ID').format(product.price)}
                    </p>
                    
                    <AddToCartButton product={{ 
                      id: product.id, 
                      name: product.name, 
                      price: product.price, 
                      quantity: 1 
                    }} />
                  </div>

                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-slate-900/30 border border-slate-800 rounded-3xl">
                <p className="text-slate-400 text-lg">Belum ada produk yang tersedia saat ini.</p>
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}