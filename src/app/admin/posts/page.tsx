'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  featured_image: string | null;
  is_published: boolean;
  created_at: string;
}

export default function AdminPosts() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    author: 'Kang Hilman',
    featured_image: '',
    is_published: true
  });

  const checkAuthAndFetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    fetchPosts();
  };

  const fetchPosts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPosts(data);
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
    setFormData({ title: '', slug: '', content: '', author: 'Kang Hilman', featured_image: '', is_published: true });
    setUploadFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (item: Post) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      title: item.title,
      slug: item.slug,
      content: item.content,
      author: item.author,
      featured_image: item.featured_image || '',
      is_published: item.is_published
    });
    setUploadFile(null);
    setImagePreview(item.featured_image || null);
    setIsModalOpen(true);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    setFormData({ ...formData, title, slug });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      setImagePreview(URL.createObjectURL(file));
      setFormData({ ...formData, featured_image: '' }); 
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData({ ...formData, featured_image: url });
    setImagePreview(url); 
    setUploadFile(null); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let finalImageUrl = formData.featured_image;

    if (uploadFile) {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('blog-images')
        .upload(fileName, uploadFile);

      if (uploadError) {
        alert('Gagal mengupload thumbnail blog: ' + uploadError.message);
        setIsSubmitting(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('blog-images')
        .getPublicUrl(fileName);

      finalImageUrl = publicUrlData.publicUrl;
    }

    const payload = {
      title: formData.title,
      slug: formData.slug,
      content: formData.content,
      author: formData.author,
      featured_image: finalImageUrl || null,
      is_published: formData.is_published
    };

    if (isEditing && editId) {
      await supabase.from('posts').update(payload).eq('id', editId);
    } else {
      await supabase.from('posts').insert([payload]);
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
    fetchPosts(); 
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus artikel ini? Tindakan ini tidak dapat dibatalkan.')) {
      await supabase.from('posts').delete().eq('id', id);
      fetchPosts();
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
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
          <Link href="/admin/products" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>📦</span> Kelola Store
          </Link>
          <Link href="/admin/portfolios" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800/50 hover:text-white rounded-xl font-medium transition-all">
            <span>🚀</span> Kelola Portofolio
          </Link>
          <Link href="/admin/posts" className="flex items-center gap-3 px-4 py-3 bg-orange-500/10 text-orange-400 rounded-xl font-bold border border-orange-500/20 transition-all">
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
            <h1 className="text-3xl font-bold text-white">Kelola Blog</h1>
            <p className="text-slate-400 mt-1">Tulis dan publikasikan artikel, berita, atau wawasan teknologi.</p>
          </div>
          <button onClick={openModalForCreate} className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-[0_0_15px_-5px_rgba(249,115,22,0.4)]">
            + Tulis Artikel
          </button>
        </header>

        <div className="p-8">
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 text-slate-300 text-sm uppercase tracking-wider border-b border-slate-700">
                    <th className="p-4 font-semibold">Artikel</th>
                    <th className="p-4 font-semibold text-center">Tanggal</th>
                    <th className="p-4 font-semibold text-center">Status</th>
                    <th className="p-4 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">Belum ada artikel. Klik &quot;Tulis Artikel&quot; di atas.</td>
                    </tr>
                  ) : (
                    posts.map((item) => (
                      <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 flex items-center gap-4">
                          <div className="w-16 h-12 bg-slate-800 rounded-lg overflow-hidden shrink-0 border border-slate-700">
                            {item.featured_image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.featured_image} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xl">📰</div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-white max-w-sm truncate">{item.title}</p>
                            <p className="text-xs text-slate-500 mt-1">Oleh: {item.author}</p>
                          </div>
                        </td>
                        <td className="p-4 text-center text-slate-400 text-sm">
                          {formatDate(item.created_at)}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.is_published ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                            {item.is_published ? 'Publik' : 'Draft'}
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
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
              <h2 className="text-2xl font-bold text-white">{isEditing ? 'Edit Artikel' : 'Tulis Artikel Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-2xl">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-5">
                  
                  <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-800">
                    <p className="text-sm font-semibold text-slate-400 mb-3">Thumbnail Artikel</p>
                    {imagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded-lg border border-slate-700 mb-3" />
                    ) : (
                      <div className="w-full h-32 bg-slate-950 rounded-lg border border-slate-700 flex items-center justify-center mb-3 text-2xl opacity-50">📰</div>
                    )}
                    
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="w-full text-slate-300 text-xs file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-orange-500/20 file:text-orange-400 hover:file:bg-orange-500/30 cursor-pointer mb-2" 
                    />
                    <input type="url" value={formData.featured_image} onChange={handleUrlChange} placeholder="Atau Link URL..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500 text-xs" />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-1">Penulis</label>
                    <input type="text" required value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500" />
                  </div>

                  <div className="flex items-center gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                    <input 
                      type="checkbox" 
                      id="isPublished"
                      checked={formData.is_published} 
                      onChange={(e) => setFormData({...formData, is_published: e.target.checked})} 
                      className="w-5 h-5 accent-orange-500 cursor-pointer" 
                    />
                    <label htmlFor="isPublished" className="text-sm font-semibold text-white cursor-pointer select-none">
                      Publikasikan Sekarang
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-1">Judul Artikel</label>
                    <input type="text" required value={formData.title} onChange={handleTitleChange} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 text-lg font-bold" placeholder="Cth: Masa Depan Pertanian dengan IoT" />
                  </div>

                  <div>
                    {/* Konflik 'block' dihapus di sini, hanya menggunakan 'flex' */}
                    <label className="flex text-sm font-semibold text-slate-400 mb-1 justify-between items-center">
                      <span>Konten Artikel (HTML Supported)</span>
                    </label>
                    <p className="text-xs text-slate-500 mb-2">Gunakan tag HTML dasar seperti &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;, &lt;strong&gt; untuk merapikan teks.</p>
                    <textarea 
                      required 
                      rows={14} 
                      value={formData.content} 
                      onChange={(e) => setFormData({...formData, content: e.target.value})} 
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-slate-300 focus:outline-none focus:border-orange-500 font-mono text-sm leading-relaxed"
                      placeholder="<p>Internet of Things (IoT) telah mengubah cara kita...</p>"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition flex items-center gap-2">
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Artikel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}