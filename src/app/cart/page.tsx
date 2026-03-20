'use client';

import Link from 'next/link';
import { useCart, CartItem } from '../../context/CartContext';
import { useState } from 'react';

export default function CartPage() {
  // Tambahkan clearCart untuk mengosongkan keranjang setelah checkout
  const { cart, removeFromCart, updateQuantity, totalPrice, isMounted, clearCart } = useCart();
  
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleWhatsAppCheckout = () => {
    // 1. Validasi form
    if (!customer.name || !customer.email || !customer.phone) {
      alert('Mohon lengkapi Nama, Email, dan Nomor WhatsApp Anda terlebih dahulu.');
      return;
    }

    // 2. Nomor WhatsApp Admin (GANTI DENGAN NOMOR ASLI ANDA, gunakan awalan 62)
    const adminPhone = '6281234567890'; 

    // 3. Merakit format pesan WhatsApp
    let message = `Halo *Hilman Technology*, saya ingin melakukan pemesanan dari website:\n\n`;
    message += `*🛒 Rincian Pesanan:*\n`;
    
    cart.forEach((item: CartItem, index: number) => {
      message += `${index + 1}. ${item.name} (${item.quantity}x) - Rp ${new Intl.NumberFormat('id-ID').format(item.price * item.quantity)}\n`;
    });

    message += `\n*💰 Total Tagihan: Rp ${new Intl.NumberFormat('id-ID').format(totalPrice)}*\n\n`;
    message += `*👤 Data Pemesan:*\n`;
    message += `- Nama: ${customer.name}\n`;
    message += `- Email: ${customer.email}\n`;
    message += `- WA: ${customer.phone}\n\n`;
    message += `Mohon informasi rekening untuk proses transfer. Terima kasih!`;

    // 4. Mengubah teks menjadi format URL yang dipahami browser
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${adminPhone}?text=${encodedMessage}`;

    // 5. Mengosongkan keranjang belanja
    clearCart();

    // 6. Membuka tab baru menuju WhatsApp
    window.open(whatsappUrl, '_blank');
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Menginisialisasi modul keranjang...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-75 bg-blue-900/20 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 tracking-tight">Keranjang <span className="text-orange-400">Pintar</span></h1>
        <p className="text-slate-400 mb-10">Selesaikan transaksi Anda untuk memulai transformasi digital.</p>

        {cart.length === 0 ? (
          <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-16 rounded-3xl text-center shadow-2xl">
            <div className="text-6xl mb-6">🛒</div>
            <h2 className="text-2xl font-bold text-white mb-4">Keranjang Anda Kosong</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">Anda belum menambahkan teknologi apapun ke dalam keranjang. Mari eksplorasi katalog kami.</p>
            <Link href="/store" className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl transition shadow-[0_0_20px_-5px_rgba(249,115,22,0.4)] hover:shadow-[0_0_25px_-5px_rgba(249,115,22,0.6)]">
              Buka Advanced Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-6">
              {cart.map((item: CartItem) => (
                <div key={item.id} className="flex flex-col sm:flex-row items-center gap-6 bg-slate-900/40 backdrop-blur-md border border-slate-800 p-6 rounded-2xl shadow-lg transition hover:border-blue-500/30">
                  <div className="w-24 h-24 bg-slate-800 rounded-xl flex items-center justify-center text-3xl border border-slate-700">
                    📦
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-xl font-bold text-white mb-1">{item.name}</h3>
                    <p className="text-blue-400 font-semibold">Rp {new Intl.NumberFormat('id-ID').format(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-slate-950 border border-slate-700 rounded-lg p-1">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition">-</button>
                      <span className="w-10 text-center font-bold text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-300 bg-red-400/10 hover:bg-red-400/20 p-2.5 rounded-lg transition" title="Hapus item">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-900/60 backdrop-blur-xl border border-blue-900/30 p-8 rounded-3xl shadow-[0_0_30px_-10px_rgba(37,99,235,0.2)] h-fit sticky top-28">
              <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-800 pb-4">Ringkasan Pesanan</h2>
              
              <div className="flex justify-between mb-4 text-slate-300">
                <span>Total Item</span>
                <span className="font-bold text-white">{cart.reduce((sum: number, i: CartItem) => sum + i.quantity, 0)}</span>
              </div>
              <div className="flex justify-between mb-8 text-xl">
                <span className="text-slate-300">Total Harga</span>
                <span className="font-extrabold text-orange-400">Rp {new Intl.NumberFormat('id-ID').format(totalPrice)}</span>
              </div>

              <form className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Nama Lengkap</label>
                  <input type="text" value={customer.name} onChange={(e) => setCustomer({...customer, name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition" placeholder="Contoh: Budi Santoso" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Email Aktif</label>
                  <input type="email" value={customer.email} onChange={(e) => setCustomer({...customer, email: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition" placeholder="budi@email.com" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Nomor WhatsApp</label>
                  <input type="tel" value={customer.phone} onChange={(e) => setCustomer({...customer, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition" placeholder="081234567890" required />
                </div>
              </form>

              {/* Tombol Diubah Menjadi Tema WhatsApp */}
              <button 
                type="button"
                onClick={handleWhatsAppCheckout}
                className="w-full bg-green-600 hover:bg-green-500 text-white font-extrabold py-4 px-6 rounded-xl transition shadow-[0_0_20px_-5px_rgba(22,163,74,0.5)] flex justify-center items-center gap-2 group"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                Pesan via WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}