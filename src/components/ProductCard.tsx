'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '@/lib/types';
import { discountPercent, formatCurrency } from '@/lib/utils';
import { ProductVisual } from './ProductVisual';
import { addToCart } from '@/lib/cart';

export function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  const finalPrice = product.sale_price ?? product.price;
  const discount = discountPercent(product.price, product.sale_price);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-cyan-300/10 bg-white/[0.045] p-3 shadow-card transition hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.07] hover:shadow-neon">
      <div className="absolute right-3 top-3 z-10 rounded-full border border-white/10 bg-black/30 p-2 text-slate-300 backdrop-blur hover:text-white">
        <Heart className="h-4 w-4" />
      </div>
      {(badge || discount > 0) && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-gradient-to-r from-cyber-red to-pink-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
          {badge ?? `-${discount}%`}
        </span>
      )}
      <Link href={`/products/${product.slug}`}>
        <ProductVisual product={product} />
        <div className="mt-4 space-y-1">
          <h3 className="line-clamp-2 min-h-[44px] text-sm font-semibold text-white">{product.name}</h3>
          <p className="line-clamp-1 text-xs text-slate-400">{product.short_description}</p>
        </div>
      </Link>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <div className="text-base font-extrabold text-white">{formatCurrency(finalPrice)}</div>
          {product.sale_price ? <div className="text-xs text-slate-500 line-through">{formatCurrency(product.price)}</div> : null}
          <div className="mt-1 flex items-center gap-1 text-xs text-slate-300">
            <Star className="h-3.5 w-3.5 fill-cyber-gold text-cyber-gold" />
            {product.rating_average.toFixed(1)} <span className="text-slate-500">({product.rating_count})</span>
          </div>
        </div>
        <button
          aria-label="Thêm vào giỏ"
          onClick={() => addToCart(product, 1)}
          className="rounded-xl bg-cyber-glow p-3 text-white shadow-neon transition hover:scale-105"
        >
          <ShoppingCart className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
