
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import type { CartItem } from '@/lib/types';
import { cartTotal, clearCart, getCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const total = useMemo(
    () => cartTotal(items),
    [items]
  );

  useEffect(() => {
    setItems(getCart());
  }, []);

  // ======================================
  // DAT HANG VA TRU TON KHO
  // ======================================
  async function handleSubmit(formData: FormData) {
    if (loading) return;

    setLoading(true);
    setError('');

    const payload = {
      customer_name: String(
        formData.get('customer_name') ?? ''
      ).trim(),

      customer_phone: String(
        formData.get('customer_phone') ?? ''
      ).trim(),

      shipping_address: String(
        formData.get('shipping_address') ?? ''
      ).trim(),

      payment_method: String(
        formData.get('payment_method') ?? 'cod'
      ),
    };

    if (
      !payload.customer_name ||
      !payload.customer_phone ||
      !payload.shipping_address
    ) {
      setError('Vui lòng nhập đủ thông tin nhận hàng.');
      setLoading(false);
      return;
    }

    if (items.length === 0) {
      setError('Giỏ hàng đang trống.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError('Bạn cần đăng nhập trước khi đặt hàng.');
        return;
      }

      // Chi gui ma san pham va so luong.
      // Gia ban va tong tien duoc Supabase tinh lai.
      const orderItems = items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      }));

      // Goi ham PostgreSQL:
      // 1. Kiem tra ton kho
      // 2. Tao don hang
      // 3. Luu chi tiet
      // 4. Tru ton kho
      // Tat ca trong mot giao dich
      const { data: orderId, error: orderError } =
        await supabase.rpc('cyberphone_place_order', {
          p_customer_name: payload.customer_name,
          p_customer_phone: payload.customer_phone,
          p_shipping_address: payload.shipping_address,
          p_payment_method: payload.payment_method,
          p_items: orderItems,
        });

      if (orderError) {
        throw new Error(orderError.message);
      }

      if (!orderId) {
        throw new Error('Không nhận được mã đơn hàng.');
      }

      // Chi xoa gio hang sau khi Supabase thanh cong
      clearCart();
      setItems([]);
      setSuccess(true);

    } catch (err) {
      console.error('Lỗi đặt hàng:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Không thể đặt hàng. Vui lòng thử lại.'
      );

    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // TRANG DAT HANG THANH CONG
  // ======================================
  if (success) {
    return (
      <div className="min-h-screen bg-cyber-bg px-4 py-16">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.045] p-6 text-center sm:p-10">

          <CheckCircle2 className="mx-auto h-16 w-16 text-cyan-300" />

          <h1 className="mt-5 text-2xl font-black text-white sm:text-3xl">
            Đặt hàng thành công
          </h1>

          <p className="mt-3 text-slate-400">
            Đơn hàng đã được ghi nhận với trạng thái Chờ xác nhận.
          </p>

          <Link
            href="/account/orders"
            className="mt-6 inline-flex rounded-2xl bg-cyber-glow px-6 py-3 font-bold text-white"
          >
            Xem lịch sử đơn hàng
          </Link>

        </div>
      </div>
    );
  }

  // ======================================
  // GIAO DIEN THANH TOAN
  // ======================================
  return (
    <div className="min-h-screen bg-cyber-bg">

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px] lg:gap-8 lg:px-8">

        <section className="rounded-3xl border border-white/10 bg-white/[0.045] p-5 sm:p-6">

          <h1 className="text-2xl font-black text-white sm:text-3xl">
            Thông tin đặt hàng
          </h1>

          <p className="mt-2 text-slate-400">
            Thanh toán giả lập phục vụ demo đồ án.
          </p>

          <form
            action={handleSubmit}
            className="mt-6 space-y-4"
          >

            <Field
              name="customer_name"
              label="Họ tên người nhận"
              placeholder="Nguyễn Văn A"
            />

            <Field
              name="customer_phone"
              label="Số điện thoại"
              placeholder="0900000000"
            />

            <label className="block">
              <span className="text-sm font-semibold text-slate-300">
                Địa chỉ giao hàng
              </span>

              <textarea
                name="shipping_address"
                rows={4}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
                placeholder="Nhập địa chỉ nhận hàng"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-300">
                Phương thức thanh toán
              </span>

              <select
                name="payment_method"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
              >
                <option value="cod">
                  Thanh toán khi nhận hàng
                </option>

                <option value="bank_transfer">
                  Chuyển khoản ngân hàng giả lập
                </option>

                <option value="e_wallet">
                  Ví điện tử giả lập
                </option>
              </select>
            </label>

            {error ? (
              <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading || items.length === 0}
              className="rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 font-bold text-white shadow-neon disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? 'Đang xử lý...'
                : 'Xác nhận đặt hàng'}
            </button>

          </form>
        </section>

        {/* TOM TAT DON HANG */}
        <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.045] p-5 sm:p-6">

          <h2 className="text-xl font-bold text-white">
            Đơn hàng
          </h2>

          <div className="mt-4 space-y-3">

            {items.map((item) => (
              <div
                key={item.product.id}
                className="flex justify-between gap-3 text-sm"
              >
                <span className="text-slate-300">
                  {item.product.name} × {item.quantity}
                </span>

                <span className="font-bold text-white">
                  {formatCurrency(
                    (item.product.sale_price ??
                      item.product.price) *
                      item.quantity
                  )}
                </span>
              </div>
            ))}

          </div>

          <div className="mt-5 flex justify-between border-t border-white/10 pt-4 text-lg font-black text-white">
            <span>Tổng</span>
            <span>{formatCurrency(total)}</span>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Giá và tồn kho sẽ được kiểm tra lại
            khi xác nhận đặt hàng.
          </p>

        </aside>

      </div>
    </div>
  );
}

// ======================================
// INPUT DUNG CHUNG
// ======================================
function Field({
  name,
  label,
  placeholder,
}: {
  name: string;
  label: string;
  placeholder: string;
}) {
  return (
    <label className="block">

      <span className="text-sm font-semibold text-slate-300">
        {label}
      </span>

      <input
        name={name}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
        placeholder={placeholder}
      />

    </label>
  );
}
