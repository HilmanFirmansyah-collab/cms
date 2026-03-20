'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string | null;
  is_active: boolean;
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: 0,
    description: '',
    image_url: '',
    is_active: true
  });

  const checkAuthAndFetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    fetchProducts();
  };

  const fetchProducts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    checkAuthAndFetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const openModalForCreate = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ name: '', category: '', price: 0, description: '', image_url: '', is_active: true });
    setUploadFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (item: Product) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description || '',
      image_url: item.image_url || '',
      is_active: item.is_active
    });
    setUploadFile(null);
    setImagePreview(item.image_url || null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      setImagePreview(URL.createObjectURL(file));
      setFormData({ ...formData, image_url: '' }); 
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData({ ...formData, image_url: url });
    setImagePreview(url); 
    setUploadFile(null); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let finalImageUrl = formData.image_url;

    if (uploadFile) {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload ke bucket 'product-images'
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, uploadFile);

      if (uploadError) {
        alert('Gagal mengupload gambar produk: ' + uploadError.message);
        setIsSubmitting(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      finalImageUrl = publicUrlData.publicUrl;
    }

    const payload = {
      name: formData.name,
      category: formData.category,
      price: formData.price,
      description: formData.description,
      image_url: finalImageUrl || null,
      is_active: formData.is_active
    };

    if (isEditing && editId) {
      await supabase.from('products').update(payload).eq('id', editId);
    } else {
      await supabase.from('products').insert([payload]);
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
    fetchProducts(); 
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus produk ini secara permanen?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden font-sans relative">
      
      <aside className="w-72 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 hidden md:flex flex-col z-20">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">CMS <span className="text-orange-500">Panel</span></h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>📊</span> Dashboard
          </Link>
          <Link href="/admin/products" className="flex items-center gap-3 px-4 py-3 bg-orange-500/10 text-orange-400 rounded-xl font-bold border border-orange-500/20 transition-all">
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
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-bold transition-all">
            <span>🚪</span> Keluar Sesi
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative z-10">
        <header className="p-8 flex justify-between items-center border-b border-slate-800/50 bg-slate-900/20 backdrop-blur-sm sticky top-0 z-20">
          <div>
            <h1 className="text-3xl font-bold text-white">Kelola Store</h1>
            <p className="text-slate-400 mt-1">Atur produk, harga, dan ketersediaan barang di marketplace Anda.</p>
          </div>
          <button onClick={openModalForCreate} className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-[0_0_15px_-5px_rgba(249,115,22,0.4)]">
            + Tambah Produk
          </button>
        </header>

        <div className="p-8">
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 text-slate-300 text-sm uppercase tracking-wider border-b border-slate-700">
                    <th className="p-4 font-semibold">Produk</th>
                    <th className="p-4 font-semibold">Harga</th>
                    <th className="p-4 font-semibold text-center">Status</th>
                    <th className="p-4 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">Belum ada produk. Klik &quot;Tambah Produk&quot; di atas.</td>
                    </tr>
                  ) : (
                    products.map((item) => (
                      <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-800 rounded-lg overflow-hidden shrink-0 border border-slate-700">
                            {item.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xl">📦</div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-white">{item.name}</p>
                            <p className="text-xs font-bold text-orange-400 bg-orange-950/60 border border-orange-700/50 px-2 py-0.5 rounded-full inline-block mt-1">{item.category}</p>
                          </div>
                        </td>
                        <td className="p-4 font-bold text-blue-300">
                          Rp {new Intl.NumberFormat('id-ID').format(item.price)}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.is_active ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                            {item.is_active ? 'Tersedia' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-3">
                            <button onClick={() => openModalForEdit(item)} className="text-blue-400 hover:text-blue-300 text-sm font-semibold bg-blue-500/10 px-3 py-1.5 rounded-lg transition">Edit</button>
                            <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-300 text-sm font-semibold bg-red-500/10 px-3 py-1.5 rounded-lg transition">Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL FORM (POP-UP) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
              <h2 className="text-2xl font-bold text-white">{isEditing ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-2xl">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              
              {/* AREA PREVIEW GAMBAR */}
              {imagePreview && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-slate-400 mb-2">Preview Gambar Produk:</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl border border-slate-700 shadow-inner" />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-800/30 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-1">Upload Foto Produk</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-500/20 file:text-orange-400 hover:file:bg-orange-500/30 cursor-pointer" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-1">Atau Gunakan Link URL</label>
                  <input type="url" value={formData.image_url} onChange={handleUrlChange} placeholder="https://..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-1">Nama Produk</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500" placeholder="Cth: Modul Hidroponik ESP8266" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-1">Kategori</label>
                  <input type="text" required value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500" placeholder="Cth: Hardware IoT" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-1">Harga (Rupiah)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
                  <input 
                    type="number" 
                    required 
                    min="0"
                    value={formData.price} 
                    onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} 
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-12 pr-4 py-2.5 text-white focus:outline-none focus:border-orange-500" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-1">Deskripsi Lengkap</label>
                <textarea required rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500"></textarea>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={formData.is_active} 
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})} 
                  className="w-5 h-5 accent-orange-500 cursor-pointer" 
                />
                <label htmlFor="isActive" className="text-sm font-semibold text-white cursor-pointer select-none">
                  Produk Aktif (Tampilkan di Katalog)
                </label>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition flex items-center gap-2">
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}