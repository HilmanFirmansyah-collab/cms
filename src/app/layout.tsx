import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

// Import komponen UI
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// IMPORT CART PROVIDER (SESUAIKAN JALUR FOLDERNYA JIKA PERLU)
// Jika CartContext ada di dalam folder 'context':
import { CartProvider } from '../context/CartContext'; 

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Platform UMKM Digital | by Hilman Technology',
  description: 'Sistem informasi, portofolio, dan layanan digital terintegrasi.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${inter.className} bg-slate-950 text-slate-200 selection:bg-orange-500/30 antialiased flex flex-col min-h-screen`}>
        
        {/* SELURUH APLIKASI HARUS DIBUNGKUS OLEH CART PROVIDER */}
        <CartProvider>
          <Navbar />
          
          <main className="grow pt-20">
            {children}
          </main>

          <Footer />
        </CartProvider>
        
      </body>
    </html>
  );
}