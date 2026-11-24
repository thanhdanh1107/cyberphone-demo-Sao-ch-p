
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// TRANG THAI DON HANG
const statusLabels: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao hàng',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

// QUY TRINH XU LY DON HANG
const nextStatuses: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed'],
  completed: [],
  cancelled: [],
};

type OrderRow = {
  id: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  total_amount: number;
  created_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price?: number | null;
  unit_price?: number | null;
};

type ProductNameRow = {
  id: string;
  name: string;
};

function goError(message: string): never {
  redirect(
    '/admin/orders?error=' +
    encodeURIComponent(message)
  );
}

// ========================================
// CAP NHAT TRANG THAI DON HANG
// ========================================
async function updateOrderStatus(formData: FormData) {
  'use server';

  const supabase = createSupabaseServerClient();

  // Kiem tra dang nhap
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?redirectTo=/admin/orders');
  }

  // Kiem tra quyen Admin
  const { data: profile, error: profileError } =
    await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

  if (profileError || profile?.role !== 'admin') {
    redirect('/');
  }

  const orderId = String(
    formData.get('order_id') ?? ''
  ).trim();

  const newStatus = String(
    formData.get('status') ?? ''
  ).trim();

  if (!orderId || !newStatus) {
    goError('Thiếu thông tin cập nhật đơn hàng.');
  }

  // Lay trang thai hien tai tu Database
  const { data: order, error: readError } =
    await supabase
      .from('orders')
      .select('id,status')
      .eq('id', orderId)
      .maybeSingle();

  if (readError) {
    goError(readError.message);
  }

  if (!order) {
    goError('Không tìm thấy đơn hàng.');
  }

  // Kiem tra chuyen trang thai hop le
  const allowed = nextStatuses[order.status] ?? [];

  if (!allowed.includes(newStatus)) {
    goError('Không thể chuyển sang trạng thái đã chọn.');
  }

  // Luu trang thai vao Supabase
  const { data: updated, error: updateError } =
    await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)
      .eq('status', order.status)
      .select('id')
      .maybeSingle();

  if (updateError) {
    goError(
      'Không thể cập nhật đơn hàng: ' +
      updateError.message
    );
  }

  if (!updated) {
    goError(
      'Cập nhật không thành công. ' +
      'Hãy kiểm tra quyền Supabase hoặc tải lại trang.'
    );
  }

  // Cap nhat giao dien Admin va khach hang
  revalidatePath('/admin/orders');
  revalidatePath('/account/orders');
  revalidatePath('/admin');

  redirect('/admin/orders?success=1');
}

// ========================================
// TRANG QUAN LY DON HANG
// ========================================
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
    success?: string;
  };
}) {
  const supabase = createSupabaseServerClient();

  // Bao ve trang Admin
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?redirectTo=/admin/orders');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    redirect('/');
  }

  // Lay danh sach don hang
  const { data: ordersData, error: ordersError } =
    await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

  if (ordersError) {
    throw new Error(ordersError.message);
  }

  const orders = (ordersData ?? []) as OrderRow[];

  // Lay chi tiet cac don hang
  let orderItems: OrderItemRow[] = [];
  let itemsError: string | null = null;

  if (orders.length > 0) {
    const result = await supabase
      .from('order_items')
      .select('*')
      .in(
        'order_id',
        orders.map((order) => order.id)
      );

    itemsError = result.error?.message ?? null;
    orderItems = (result.data ?? []) as OrderItemRow[];
  }

  // Lay ten san pham
  const productIds = Array.from(
    new Set(orderItems.map((item) => item.product_id))
  ).filter(Boolean);

  let productNames: ProductNameRow[] = [];

  if (productIds.length > 0) {
    const { data } = await supabase
      .from('products')
      .select('id,name')
      .in('id', productIds);

    productNames = (data ?? []) as ProductNameRow[];
  }

  const productMap = new Map(
    productNames.map((product) => [
      product.id,
      product.name,
    ])
  );

  return (
    <div className="space-y-5 text-white">

      {/* TIEU DE */}
      <div>
        <h1 className="text-3xl font-black text-white sm:text-4xl">
          Quản lý đơn hàng
        </h1>

        <p className="mt-2 text-slate-400">
          Theo dõi, xem chi tiết và cập nhật trạng thái đơn hàng.
        </p>
      </div>

      {/* THONG BAO THANH CONG */}
      {searchParams?.success && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
          Đã cập nhật trạng thái đơn hàng thành công!
        </div>
      )}

      {/* THONG BAO LOI */}
      {searchParams?.error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {searchParams.error}
        </div>
      )}

      {itemsError && (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-200">
          Không tải được chi tiết đơn hàng: {itemsError}
        </div>
      )}

      {/* DANH SACH DON HANG */}
      <div className="space-y-4">

        {orders.map((order) => {
          const items = orderItems.filter(
            (item) => item.order_id === order.id
          );

          const allowedStatuses =
            nextStatuses[order.status] ?? [];

          return (
            <div
              key={order.id}
              className="rounded-3xl border border-white/10 bg-white/[0.045] p-5"
            >

              {/* THONG TIN CHUNG */}
              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <div className="font-bold text-white">
                    #
                    {String(order.id)
                      .slice(0, 8)
                      .toUpperCase()}
                    {' · '}
                    {order.customer_name}
                  </div>

                  <div className="mt-1 text-sm text-slate-400">
                    {formatDate(order.created_at)}
                    {' · '}
                    {order.customer_phone}
                  </div>

                  <div className="mt-1 text-sm text-slate-400">
                    {order.shipping_address}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-white">
                    {formatCurrency(order.total_amount)}
                  </div>

                  <span className="mt-2 inline-flex rounded-full bg-cyan-400/10 px-3 py-1 text-sm font-bold text-cyan-200">
                    {statusLabels[order.status] ??
                      order.status}
                  </span>
                </div>
              </div>

              {/* CHI TIET SAN PHAM */}
              <details className="mt-5 rounded-xl border border-white/10 bg-[#0b1425]">

                <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-cyan-300">
                  Xem chi tiết đơn hàng ({items.length} sản phẩm)
                </summary>

                <div className="space-y-3 border-t border-white/10 p-4">

                  {items.map((item) => {
                    const rawPrice =
                      item.price ?? item.unit_price;

                    const unitPrice =
                      rawPrice == null
                        ? null
                        : Number(rawPrice);

                    const hasPrice =
                      unitPrice !== null &&
                      Number.isFinite(unitPrice);

                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-black/20 p-3"
                      >
                        <div className="font-semibold">
                          {productMap.get(item.product_id) ??
                            item.product_id}
                        </div>

                        <div className="mt-1 text-sm text-slate-400">
                          Số lượng: {item.quantity}
                        </div>

                        <div className="mt-1 text-sm text-slate-400">
                          Đơn giá:{' '}
                          {hasPrice
                            ? formatCurrency(unitPrice)
                            : 'Chưa có dữ liệu'}
                        </div>

                        <div className="mt-1 font-bold text-cyan-300">
                          Thành tiền:{' '}
                          {hasPrice
                            ? formatCurrency(
                                unitPrice * item.quantity
                              )
                            : 'Chưa có dữ liệu'}
                        </div>
                      </div>
                    );
                  })}

                  {items.length === 0 && (
                    <p className="text-sm text-slate-400">
                      Chưa có chi tiết sản phẩm để hiển thị.
                    </p>
                  )}
                </div>
              </details>

              {/* CAP NHAT TRANG THAI */}
              <div className="mt-5 border-t border-white/10 pt-4">

                <p className="mb-3 text-sm font-bold text-white">
                  Xử lý đơn hàng
                </p>

                {allowedStatuses.length > 0 ? (
                  <form
                    action={updateOrderStatus}
                    className="flex flex-wrap items-end gap-3"
                  >

                    <input
                      type="hidden"
                      name="order_id"
                      value={order.id}
                    />

                    <label className="flex-1 text-sm text-slate-300">
                      Chuyển trạng thái

                      <select
                        name="status"
                        required
                        defaultValue={allowedStatuses[0]}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-[#06101f] px-4 py-3 text-white outline-none focus:border-cyan-400"
                      >
                        {allowedStatuses.map((status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-bold text-white hover:opacity-90"
                    >
                      Cập nhật trạng thái
                    </button>
                  </form>
                ) : (
                  <p className="text-sm text-slate-400">
                    {order.status === 'completed'
                      ? 'Đơn hàng đã hoàn thành.'
                      : order.status === 'cancelled'
                        ? 'Đơn hàng đã hủy.'
                        : 'Không có thao tác tiếp theo.'}
                  </p>
                )}
              </div>

            </div>
          );
        })}

        {orders.length === 0 && (
          <div className="rounded-3xl border border-white/10 p-10 text-center text-slate-400">
            Chưa có đơn hàng.
          </div>
        )}
      </div>
    </div>
  );
}
