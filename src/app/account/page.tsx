
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Package,
  LogOut,
  Save,
} from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ==================================
// CAP NHAT THONG TIN CA NHAN
// ==================================

async function updateProfileAction(formData: FormData) {
  'use server';

  const supabase = createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?redirectTo=/account');
  }

  const fullName = String(
    formData.get('full_name') ?? ''
  ).trim();

  const phone = String(
    formData.get('phone') ?? ''
  ).trim();

  const address = String(
    formData.get('address') ?? ''
  ).trim();

  // Kiem tra du lieu dau vao
  if (
    fullName.length < 2 ||
    fullName.length > 100 ||
    address.length > 255
  ) {
    redirect('/account?error=invalid');
  }

  if (
    phone &&
    !/^(0\d{9}|\+84\d{9})$/.test(phone)
  ) {
    redirect('/account?error=phone');
  }

  // Chi cap nhat thong tin duoc phep
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone: phone || null,
      address: address || null,
    })
    .eq('id', user.id)
    .select('id')
    .maybeSingle();

  if (error || !data) {
    console.error('Loi cap nhat profile:', error);
    redirect('/account?error=save');
  }

  revalidatePath('/account');
  redirect('/account?updated=1');
}

// ==================================
// DANG XUAT
// ==================================

async function signOutAction() {
  'use server';

  const supabase = createSupabaseServerClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error('Đăng xuất thất bại');
  }

  redirect('/login');
}

// ==================================
// TRANG THONG TIN TAI KHOAN
// ==================================

export default async function AccountPage({
  searchParams,
}: {
  searchParams?: {
    updated?: string;
    error?: string;
  };
}) {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?redirectTo=/account');
  }

  const { data: profile, error: profileError } =
    await supabase
      .from('profiles')
      .select('full_name, email, phone, address, role')
      .eq('id', user.id)
      .maybeSingle();

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    'Khách hàng';

  const email = profile?.email || user.email || '';

  const errorMessages: Record<string, string> = {
    invalid: 'Họ tên phải có từ 2 đến 100 ký tự, địa chỉ tối đa 255 ký tự.',
    phone: 'Số điện thoại chưa hợp lệ. Hãy nhập số Việt Nam gồm 10 chữ số.',
    save: 'Không lưu được thông tin. Vui lòng kiểm tra quyền truy cập hoặc thử lại.',
  };

  return (
    <main className="min-h-screen bg-cyber-bg px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">

        {/* TIEU DE */}
        <div className="mb-8 flex items-center gap-4">
          <div className="rounded-2xl bg-cyan-400/10 p-4 text-cyan-300">
            <UserRound className="h-9 w-9" />
          </div>

          <div>
            <p className="text-sm font-semibold text-cyan-300">
              CYBERPHONE ACCOUNT
            </p>

            <h1 className="text-3xl font-bold text-white">
              Thông tin tài khoản
            </h1>
          </div>
        </div>

        {/* THONG TIN HIEN TAI */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-card sm:p-8">

          <h2 className="mb-6 text-2xl font-bold text-white">
            Xin chào, {fullName}!
          </h2>

          {profileError && (
            <p className="mb-5 rounded-xl bg-red-500/10 p-3 text-red-200">
              Không đọc được hồ sơ: {profileError.message}
            </p>
          )}

          {searchParams?.updated === '1' && (
            <p className="mb-5 rounded-xl border border-green-400/30 bg-green-500/10 p-4 font-semibold text-green-300">
              Cập nhật thông tin cá nhân thành công!
            </p>
          )}

          {searchParams?.error && (
            <p className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-red-300">
              {errorMessages[searchParams.error] ||
                'Có lỗi xảy ra.'}
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Info
              icon={<UserRound />}
              label="Họ và tên"
              value={fullName}
            />

            <Info
              icon={<Mail />}
              label="Email"
              value={email}
            />

            <Info
              icon={<Phone />}
              label="Số điện thoại"
              value={profile?.phone || 'Chưa cập nhật'}
            />

            <Info
              icon={<MapPin />}
              label="Địa chỉ"
              value={profile?.address || 'Chưa cập nhật'}
            />

            <Info
              icon={<ShieldCheck />}
              label="Vai trò tài khoản"
              value={
                profile?.role === 'admin'
                  ? 'Quản trị viên'
                  : 'Khách hàng'
              }
            />
          </div>

          {/* CHINH SUA THONG TIN */}
          <div className="mt-8 border-t border-white/10 pt-8">
            <h3 className="mb-2 text-xl font-bold text-white">
              Chỉnh sửa thông tin cá nhân
            </h3>

            <p className="mb-6 text-sm text-slate-400">
              Bạn có thể thay đổi họ tên, số điện thoại
              và địa chỉ giao hàng.
            </p>

            <form action={updateProfileAction} className="space-y-5">

              <div>
                <label
                  htmlFor="full_name"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Họ và tên
                </label>

                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={profile?.full_name || ''}
                  className="w-full rounded-xl border border-white/15 bg-[#06101f] px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Số điện thoại
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  maxLength={13}
                  defaultValue={profile?.phone || ''}
                  placeholder="Ví dụ: 0912345678"
                  className="w-full rounded-xl border border-white/15 bg-[#06101f] px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Địa chỉ nhận hàng
                </label>

                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  maxLength={255}
                  defaultValue={profile?.address || ''}
                  placeholder="Nhập địa chỉ nhận hàng của bạn"
                  className="w-full rounded-xl border border-white/15 bg-[#06101f] px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3 font-bold text-white hover:opacity-90"
              >
                <Save className="h-5 w-5" />
                Lưu thay đổi
              </button>
            </form>
          </div>

          {/* CAC CHUC NANG TAI KHOAN */}
          <div className="mt-8 flex flex-wrap gap-4 border-t border-white/10 pt-6">

            <Link
              href="/account/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
            >
              <Package className="h-5 w-5" />
              Lịch sử đơn hàng
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-red-400/30 px-5 py-3 font-bold text-red-300 hover:bg-red-500/10"
              >
                <LogOut className="h-5 w-5" />
                Đăng xuất
              </button>
            </form>
          </div>

        </section>
      </div>
    </main>
  );
}

// ==================================
// HIEN THI THONG TIN
// ==================================

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
      <div className="text-cyan-300">{icon}</div>

      <div className="min-w-0">
        <p className="text-sm text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words font-semibold text-white">
          {value}
        </p>
      </div>
    </div>
  );
}
