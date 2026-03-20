'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';

interface SiteSettings {
  id: string;
  business_name: string;
  business_description: string;
  hero_title: string;
  hero_subtitle: string;
  whatsapp_number: string;
  address: string;
  primary_color: string;
  font_family: string;
  logo_url: string | null;
}

export default function AdminSettings() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State untuk menangani upload gambar Logo
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings>({
    id: '',
    business_name: '',
    business_description: '',
    hero_title: '',
    hero_subtitle: '',
    whatsapp_number: '',
    address: '',
    primary_color: '#f97316',
    font_family: 'Inter',
    logo_url: ''
  });

  const checkAuthAndFetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    fetchSettings();
  };

  const fetchSettings = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .single();

    if (!error && data) {
      setSettings({
        id: data.id,
        business_name: data.business_name || '',
        business_description: data.business_description || '',
        hero_title: data.hero_title || '',
        hero_subtitle: data.hero_subtitle || '',
        whatsapp_number: data.whatsapp_number || '',
        address: data.address || '',
        primary_color: data.primary_color || '#f97316',
        font_family: data.font_family || 'Inter',
        logo_url: data.logo_url || ''
      });
      // Set preview logo jika sudah ada di database
      setImagePreview(data.logo_url || null);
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

  // Handler untuk Upload File Logo
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      setImagePreview(URL.createObjectURL(file));
      setSettings({ ...settings, logo_url: '' }); 
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setSettings({ ...settings, logo_url: url });
    setImagePreview(url); 
    setUploadFile(null); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let finalLogoUrl = settings.logo_url;

    // Proses Upload Gambar ke Supabase Storage (Bucket: site-images)
    if (uploadFile) {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `logo-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('site-images')
        .upload(fileName, uploadFile);

      if (uploadError) {
        alert('Gagal mengupload logo: ' + uploadError.message);
        setIsSubmitting(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('site-images')
        .getPublicUrl(fileName);

      finalLogoUrl = publicUrlData.publicUrl;
    }

    const { error } = await supabase
      .from('site_settings')
      .update({
        business_name: settings.business_name,
        business_description: settings.business_description,
        hero_title: settings.hero_title,
        hero_subtitle: settings.hero_subtitle,
        whatsapp_number: settings.whatsapp_number,
        address: settings.address,
        primary_color: settings.primary_color,
        font_family: settings.font_family,
        logo_url: finalLogoUrl || null,
        updated_at: new Date()
      })
      .eq('id', settings.id);

    setIsSubmitting(false);
    
    if (error) {
      alert('Gagal menyimpan pengaturan: ' + error.message);
    } else {
      alert('Pengaturan berhasil disimpan! Perubahan akan langsung terlihat di website publik.');
      // Update state dengan URL baru agar preview stabil
      if (finalLogoUrl) setImagePreview(finalLogoUrl);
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
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 hidden md:flex flex-col z-20">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">CMS <span className="text-orange-500">Panel</span></h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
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
          <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 bg-orange-500/10 text-orange-400 rounded-xl font-bold border border-orange-500/20 transition-all mt-4">
            <span>⚙️</span> Pengaturan Web
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-bold transition-all">
            <span>🚪</span> Keluar Sesi
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative z-10 pb-20">
        <header className="p-8 flex justify-between items-center border-b border-slate-800/50 bg-slate-900/20 backdrop-blur-sm sticky top-0 z-20">
          <div>
            <h1 className="text-3xl font-bold text-white">Pengaturan Web (White-label)</h1>
            <p className="text-slate-400 mt-1">Ubah identitas UMKM, warna tema, logo, dan teks landing page di sini.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="p-8 max-w-5xl space-y-8">
          
          {/* BAGIAN 1: IDENTITAS & LOGO BISNIS */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-6 border-b border-slate-800 pb-4">
              <span className="text-3xl">🏢</span>
              <h2 className="text-2xl font-bold text-white">Identitas & Logo Bisnis</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Area Upload Logo */}
              <div className="md:col-span-2 bg-slate-800/30 p-5 rounded-xl border border-slate-800 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className="shrink-0">
                  <p className="text-sm font-semibold text-slate-400 mb-2">Logo Saat Ini</p>
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imagePreview} alt="Logo Usaha" className="w-24 h-24 object-contain bg-slate-950 rounded-xl border border-slate-700 p-2" />
                  ) : (
                    <div className="w-24 h-24 bg-slate-950 rounded-xl border border-slate-700 flex items-center justify-center text-3xl opacity-50">🖼️</div>
                  )}
                </div>
                
                <div className="flex-1 w-full space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-1">Upload Logo Baru (Disarankan PNG Transparan)</label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-500/20 file:text-orange-400 hover:file:bg-orange-500/30 cursor-pointer" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-1">Atau Gunakan Link URL Logo</label>
                    <input type="url" value={settings.logo_url || ''} onChange={handleUrlChange} placeholder="https://..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500 text-sm" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Nama Usaha / Merek</label>
                <input type="text" required value={settings.business_name} onChange={(e) => setSettings({...settings, business_name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500" placeholder="Cth: Kedai Kopi Senja" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Nomor WhatsApp (Untuk Order)</label>
                <input type="text" required value={settings.whatsapp_number} onChange={(e) => setSettings({...settings, whatsapp_number: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500" placeholder="Cth: 6281234567890" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-400 mb-2">Deskripsi Singkat Usaha (SEO)</label>
                <textarea rows={2} required value={settings.business_description} onChange={(e) => setSettings({...settings, business_description: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500" placeholder="Jelaskan bisnis Anda dalam 1-2 kalimat..."></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-400 mb-2">Alamat Fisik Usaha</label>
                <input type="text" value={settings.address} onChange={(e) => setSettings({...settings, address: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500" placeholder="Jl. Raya Contoh No. 123, Jakarta" />
              </div>
            </div>
          </div>

          {/* BAGIAN 2: TAMPILAN & TEMA (UI/UX) */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-6 border-b border-slate-800 pb-4">
              <span className="text-3xl">🎨</span>
              <h2 className="text-2xl font-bold text-white">Tampilan & Tema (UI/UX)</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Warna Utama (Primary Color)</label>
                <div className="flex items-center gap-4 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2">
                  <input 
                    type="color" 
                    value={settings.primary_color} 
                    onChange={(e) => setSettings({...settings, primary_color: e.target.value})} 
                    className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" 
                  />
                  <input 
                    type="text" 
                    value={settings.primary_color} 
                    onChange={(e) => setSettings({...settings, primary_color: e.target.value})} 
                    className="flex-1 bg-transparent text-white focus:outline-none font-mono" 
                    placeholder="#f97316"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Jenis Huruf (Font Family)</label>
                <select 
                  value={settings.font_family} 
                  onChange={(e) => setSettings({...settings, font_family: e.target.value})} 
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-orange-500 appearance-none"
                >
                  <option value="Inter">Inter (Modern & Bersih - Direkomendasikan)</option>
                  <option value="Roboto">Roboto (Klasik Google)</option>
                  <option value="Playfair Display">Playfair Display (Elegan & Mewah)</option>
                </select>
              </div>
            </div>
          </div>

          {/* BAGIAN 3: TEKS LANDING PAGE */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-6 border-b border-slate-800 pb-4">
              <span className="text-3xl">🚀</span>
              <h2 className="text-2xl font-bold text-white">Teks Halaman Depan (Hero)</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Judul Utama (Hero Title)</label>
                <input type="text" required value={settings.hero_title} onChange={(e) => setSettings({...settings, hero_title: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 text-xl font-bold" placeholder="Cth: Kopi Terbaik di Kota Anda." />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-400 mb-2">Sub-judul (Hero Subtitle)</label>
                <textarea rows={2} required value={settings.hero_subtitle} onChange={(e) => setSettings({...settings, hero_subtitle: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500" placeholder="Berikan alasan mengapa pelanggan harus memilih bisnis Anda..."></textarea>
              </div>
            </div>
          </div>

          {/* TOMBOL SIMPAN */}
          <div className="sticky bottom-8 flex justify-end z-30">
            <button type="submit" disabled={isSubmitting} className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-4 px-10 rounded-2xl transition-all shadow-[0_10px_30px_-10px_rgba(249,115,22,0.6)] hover:shadow-[0_10px_40px_-10px_rgba(249,115,22,0.8)] flex items-center gap-3 text-lg hover:-translate-y-1">
              {isSubmitting ? 'Menyimpan Perubahan...' : '💾 Simpan & Terapkan Pengaturan'}
            </button>
          </div>

        </form>
      </main>

    </div>
  );
}