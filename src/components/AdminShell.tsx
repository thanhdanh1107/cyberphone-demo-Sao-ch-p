import Link from 'next/link';
import { LayoutDashboard, Package, ShoppingBag, Tags, UsersRound, Star } from 'lucide-react';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Sản phẩm', icon: Package },
  { href: '/admin/categories', label: 'Danh mục', icon: Tags },
  { href: '/admin/orders', label: 'Đơn hàng', icon: ShoppingBag },
  { href: '/admin/users', label: 'Người dùng', icon: UsersRound },
  { href: '/admin/reviews', label: 'Đánh giá', icon: Star },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cyber-bg">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[260px_1fr] lg:gap-6 lg:px-8 lg:py-8">
        <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.045] p-4">
          <div className="px-3 py-3 lg:py-4">
            <p className="text-xs font-semibold uppercase tracking-[.25em] text-cyan-300">Cyberphone</p>
            <h2 className="mt-1 text-xl font-black text-white">Admin Panel</h2>
          </div>
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex shrink-0 items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold text-slate-300 hover:bg-cyan-400/10 hover:text-cyan-200 lg:gap-3">
                  <Icon className="h-4 w-4" /> {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
