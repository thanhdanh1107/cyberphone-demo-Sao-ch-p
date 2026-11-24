'use client';

import Link from 'next/link';
import { Heart, Menu, Search, ShoppingCart, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getCart } from '@/lib/cart';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/', label: 'Trang chủ' },
  { href: '/products', label: 'Sản phẩm' },
  { href: '/products?category=iphone', label: 'iPhone' },
  { href: '/products?category=op-lung', label: 'Phụ kiện' },
  { href: '/products?sort=sale', label: 'Khuyến mãi' },
  
];

export function Header() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const sync = () => setCount(getCart().reduce((sum, item) => sum + item.quantity, 0));
    sync();
    window.addEventListener('cart:update', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('cart:update', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#06101f]/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-700 text-lg font-black text-white shadow-neon sm:h-10 sm:w-10 sm:text-xl">C</div>
          <div className="min-w-0">
            <div className="truncate text-lg font-black tracking-tight text-white sm:text-xl">Cyberphone</div>
            <div className="hidden text-[10px] text-cyan-200/80 sm:block">iPhone & phụ kiện chính hãng</div>
          </div>
        </Link>

        <form action="/products" className="hidden flex-1 items-center md:flex">
          <div className="relative mx-auto w-full max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              placeholder="Tìm kiếm iPhone, phụ kiện, ốp lưng, sạc..."
              className="h-11 w-full rounded-xl border border-white/10 bg-white/8 pl-11 pr-12 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/60"
            />
            <button className="absolute right-1 top-1 rounded-lg bg-cyber-glow p-2 text-white" aria-label="Tìm kiếm">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-300 lg:flex">
          {nav.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href.split('?')[0]);
            return (
              <Link key={item.href} href={item.href} className={cn('whitespace-nowrap hover:text-cyan-200', active && 'text-cyan-200')}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <Link href="/account" className="hidden text-slate-300 hover:text-white sm:block" aria-label="Tài khoản"><UserRound className="h-5 w-5" /></Link>
          <button className="hidden text-slate-300 hover:text-white sm:block" aria-label="Yêu thích"><Heart className="h-5 w-5" /></button>
          <Link href="/cart" className="relative text-slate-300 hover:text-white" aria-label="Giỏ hàng">
            <ShoppingCart className="h-6 w-6" />
            {count > 0 ? <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-cyber-glow text-xs font-bold text-white">{count}</span> : null}
          </Link>
          <button onClick={() => setOpen((value) => !value)} className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-[#06101f]/95 px-4 pb-4 pt-3 shadow-card backdrop-blur-xl lg:hidden">
          <form action="/products" className="mb-3 md:hidden">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                placeholder="Tìm sản phẩm..."
                className="h-11 w-full rounded-xl border border-white/10 bg-white/8 pl-11 pr-12 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/60"
              />
              <button className="absolute right-1 top-1 rounded-lg bg-cyber-glow p-2 text-white" aria-label="Tìm kiếm">
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>
          <nav className="grid gap-2 sm:grid-cols-2">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm font-bold text-slate-200 hover:border-cyan-300/40 hover:text-cyan-200">
                {item.label}
              </Link>
            ))}
            <Link href="/account" className="rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm font-bold text-slate-200 hover:border-cyan-300/40 hover:text-cyan-200 sm:hidden">
              Tài khoản
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
