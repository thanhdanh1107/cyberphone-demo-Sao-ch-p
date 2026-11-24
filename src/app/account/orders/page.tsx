import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PackageCheck } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order } from '@/lib/types';

const statusLabels: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao hàng',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export default async function OrdersPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirectTo=/account/orders');

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-cyber-bg">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[.3em] text-cyan-300">Cyberphone Account</p>
          <h1 className="mt-3 text-4xl font-black text-white">Lịch sử đơn hàng</h1>
        </div>
        {!orders?.length ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-10 text-center">
            <PackageCheck className="mx-auto h-14 w-14 text-cyan-300" />
            <h2 className="mt-4 text-2xl font-bold text-white">Chưa có đơn hàng</h2>
            <p className="mt-2 text-slate-400">Hãy đặt hàng để kiểm tra luồng mua sắm hoàn chỉnh.</p>
            <Link href="/products" className="mt-6 inline-flex rounded-2xl bg-cyber-glow px-6 py-3 font-bold text-white">Mua sắm</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {(orders as Order[]).map((order) => (
              <div key={order.id} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="font-bold text-white">Mã đơn: {order.id.slice(0, 8).toUpperCase()}</div>
                    <div className="mt-1 text-sm text-slate-400">{formatDate(order.created_at)}</div>
                    <div className="mt-3 text-sm text-slate-300">Người nhận: {order.customer_name} · {order.customer_phone}</div>
                    <div className="mt-1 text-sm text-slate-400">{order.shipping_address}</div>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-sm font-bold text-cyan-200">{statusLabels[order.status]}</span>
                    <div className="mt-3 text-xl font-black text-white">{formatCurrency(order.total_amount)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
