'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartItem } from '@/lib/types';
import { cartTotal, clearCart, getCart, updateCartItem } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import { ProductVisual } from '@/components/ProductVisual';

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  const reload = () => setItems(getCart());

  useEffect(() => {
    reload();
    window.addEventListener('cart:update', reload);
    return () => window.removeEventListener('cart:update', reload);
  }, []);

  const total = cartTotal(items);

  return (
    <div className="min-h-screen bg-cyber-bg">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[.3em] text-cyan-300">Cyberphone Cart</p>
          <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">Giỏ hàng</h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-10 text-center">
            <ShoppingBag className="mx-auto h-14 w-14 text-cyan-300" />
            <h2 className="mt-4 text-2xl font-bold text-white">Giỏ hàng đang trống</h2>
            <p className="mt-2 text-slate-400">Thêm vài món công nghệ cho đời bớt nhạt nào.</p>
            <Link href="/products" className="mt-6 inline-flex rounded-2xl bg-cyber-glow px-6 py-3 font-bold text-white">Mua sắm ngay</Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.product.id} className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.045] p-4 min-[520px]:grid-cols-[120px_1fr_auto]">
                  <ProductVisual product={item.product} size="sm" />
                  <div>
                    <h2 className="font-bold text-white">{item.product.name}</h2>
                    <p className="mt-1 text-sm text-slate-400">{item.product.short_description}</p>
                    <div className="mt-2 font-black text-cyan-200">{formatCurrency(item.product.sale_price ?? item.product.price)}</div>
                    <div className="mt-4 inline-flex items-center rounded-xl border border-white/10 bg-black/20">
                      <button onClick={() => updateCartItem(item.product.id, item.quantity - 1)} className="p-2 text-slate-300"><Minus className="h-4 w-4" /></button>
                      <span className="min-w-10 px-3 text-center font-bold text-white">{item.quantity}</span>
                      <button onClick={() => updateCartItem(item.product.id, item.quantity + 1)} className="p-2 text-slate-300"><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <button onClick={() => updateCartItem(item.product.id, 0)} className="h-fit rounded-xl border border-red-400/20 p-3 text-red-300 hover:bg-red-500/10"><Trash2 className="h-5 w-5" /></button>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-card sm:p-6">
              <h2 className="text-xl font-bold text-white">Tóm tắt đơn hàng</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-slate-300"><span>Tạm tính</span><span>{formatCurrency(total)}</span></div>
                <div className="flex justify-between text-slate-300"><span>Phí giao hàng</span><span>Miễn phí</span></div>
                <div className="border-t border-white/10 pt-3 flex justify-between text-lg font-black text-white"><span>Tổng cộng</span><span>{formatCurrency(total)}</span></div>
              </div>
              <Link href="/checkout" className="mt-6 block rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 text-center font-bold text-white shadow-neon">Tiến hành đặt hàng</Link>
              <button onClick={clearCart} className="mt-3 w-full rounded-2xl border border-white/10 px-6 py-3 font-bold text-slate-300 hover:bg-white/5">Xóa giỏ hàng</button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
