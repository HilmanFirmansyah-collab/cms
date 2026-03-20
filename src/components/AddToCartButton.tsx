'use client';

import { useCart, CartItem } from '../context/CartContext';
import { useState } from 'react';

export default function AddToCartButton({ product }: { product: CartItem }) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setIsAdded(true);
    
    // Kembalikan teks tombol setelah 1.5 detik
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  return (
    <button 
      onClick={handleAdd}
      disabled={isAdded}
      className={`w-full mt-5 py-3 rounded-xl font-extrabold transition transform active:scale-95 shadow-[0_5px_15px_-5px_rgba(249,115,22,0.3)] hover:shadow-[0_5px_20px_-5px_rgba(249,115,22,0.5)] flex items-center justify-center gap-2 ${
        isAdded 
        ? 'bg-green-500 text-white shadow-green-500/50 cursor-default hover:scale-100' 
        : 'bg-orange-500/90 text-white hover:bg-orange-600 hover:scale-105'
      }`}
    >
      {isAdded ? (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
          Ditambahkan!
        </>
      ) : (
        'Order Now'
      )}
    </button>
  );
}