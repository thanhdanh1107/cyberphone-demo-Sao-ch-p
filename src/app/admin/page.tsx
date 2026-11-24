import { Package, ShoppingBag, Star, UsersRound } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const supabase = createSupabaseServerClient();
  const [products, orders, users, reviews] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('total_amount', { count: 'exact' }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('reviews').select('id', { count: 'exact', head: true }),
  ]);
  const revenue = orders.data?.reduce((sum, item: any) => sum + Number(item.total_amount ?? 0), 0) ?? 0;

  return (
    <div>
      <Header title="Dashboard" subtitle="Tổng quan hệ thống bán hàng Cyberphone" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Package />} label="Sản phẩm" value={products.count ?? 0} />
        <Stat icon={<ShoppingBag />} label="Đơn hàng" value={orders.count ?? 0} />
        <Stat icon={<UsersRound />} label="Người dùng" value={users.count ?? 0} />
        <Stat icon={<Star />} label="Đánh giá" value={reviews.count ?? 0} />
      </div>
      <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.045] p-5 sm:p-6">
        <p className="text-sm uppercase tracking-[.25em] text-cyan-300">Doanh thu demo</p>
        <div className="mt-2 text-3xl font-black text-white sm:text-4xl">{formatCurrency(revenue)}</div>
        <p className="mt-2 text-sm text-slate-400">Số liệu tổng hợp từ các đơn hàng đã tạo trong hệ thống.</p>
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-black text-white sm:text-4xl">{title}</h1>
      <p className="mt-2 text-slate-400">{subtitle}</p>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">{icon}</div>
        <div className="text-3xl font-black text-white">{value}</div>
      </div>
      <div className="mt-4 font-bold text-white">{label}</div>
    </div>
  );
}
