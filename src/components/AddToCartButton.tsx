'use client';

import { ShoppingCart } from 'lucide-react';
import type { Product } from '@/lib/types';
import { addToCart } from '@/lib/cart';

export function AddToCartButton({ product }: { product: Product }) {
  return (
    <button onClick={() => addToCart(product, 1)} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 font-bold text-white shadow-neon">
      <ShoppingCart className="h-5 w-5" /> Thêm vào giỏ hàng
    </button>
  );
}
