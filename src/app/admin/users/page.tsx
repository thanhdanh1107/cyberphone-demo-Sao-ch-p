import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: string | null;
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secret) return null;

  // Chi khoi tao tren may chu. Tuyet doi khong dua secret vao client.
  return createClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function requireAdmin() {
  const supabase = createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/login?redirectTo=%2Fadmin%2Fusers');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || profile?.role !== 'admin') redirect('/');
  return { supabase, adminId: user.id };
}

function fail(message: string): never {
  redirect('/admin/users?error=' + encodeURIComponent(message));
}

// Chi Server Action nay moi duoc phep khoa / mo khoa.
async function changeAccountStatus(formData: FormData) {
  'use server';

  const { supabase, adminId } = await requireAdmin();
  const targetId = String(formData.get('user_id') ?? '').trim();
  const action = String(formData.get('account_action') ?? '').trim();
  const confirmed = String(formData.get('confirmed') ?? '');

  if (!targetId || !['block', 'unblock'].includes(action)) {
    fail('Yeu cau khong hop le.');
  }
  if (confirmed !== 'yes') fail('Can xac nhan thao tac.');
  if (targetId === adminId) fail('Ban khong the khoa tai khoan cua chinh minh.');

  // Kiem tra trong Database: khong cho tac dong tai khoan admin.
  const { data: targetProfile, error: profileError } = await supabase
    .from('profiles')
    .select('id,role')
    .eq('id', targetId)
    .maybeSingle();

  if (profileError || !targetProfile) fail('Khong tim thay tai khoan.');
  if (targetProfile.role !== 'user') {
    fail('Chi ho tro khoa/mo khoa tai khoan User, khong thay doi Admin.');
  }

  const adminClient = getSupabaseAdmin();
  if (!adminClient) {
    fail('Chua cau hinh SUPABASE_SECRET_KEY hoac SUPABASE_SERVICE_ROLE_KEY tren may chu.');
  }

  // Kiem tra user co trong Supabase Auth.
  const { data: authData, error: authReadError } = await adminClient.auth.admin.getUserById(targetId);
  if (authReadError || !authData.user) {
    fail('Khong lay duoc tai khoan tu Supabase Auth.');
  }

  const { error: changeError } = await adminClient.auth.admin.updateUserById(
    targetId,
    { ban_duration: action === 'block' ? '876000h' : 'none' }
  );

  if (changeError) fail('Supabase khong the cap nhat: ' + changeError.message);

  revalidatePath('/admin/users');
  redirect('/admin/users?success=1');
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: { success?: string; error?: string };
}) {
  const { supabase } = await requireAdmin();
  const { data, error: usersError } = await supabase
    .from('profiles')
    .select('id,email,full_name,phone,role')
    .order('created_at', { ascending: false });

  const users = (data ?? []) as ProfileRow[];
  const adminClient = getSupabaseAdmin();

  // Lay trang thai khoa tu Supabase Auth, khong dua vao cot trang thai gia.
  const accountStates = await Promise.all(users.map(async (profile) => {
    if (!adminClient) return { profile, locked: false, verified: false };

    const { data: authData, error } = await adminClient.auth.admin.getUserById(profile.id);
    if (error || !authData.user) return { profile, locked: false, verified: false };

    const authUser = authData.user as typeof authData.user & { banned_until?: string | null };
    const locked = !!authUser.banned_until &&
      new Date(authUser.banned_until).getTime() > Date.now();

    return { profile, locked, verified: true };
  }));

  return (
    <div>
      <h1 className="text-3xl font-black text-white sm:text-4xl">Quản lý người dùng</h1>
      <p className="mt-2 text-slate-400">Danh sách tài khoản, vai trò và trạng thái khóa đăng nhập.</p>

      {searchParams?.success && (
        <div className="mt-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          Đã cập nhật trạng thái tài khoản thành công!
        </div>
      )}
      {searchParams?.error && (
        <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {searchParams.error}
        </div>
      )}
      {usersError && (
        <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          Không tải được danh sách người dùng: {usersError.message}
        </div>
      )}
      {!adminClient && (
        <div className="mt-5 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
          Chưa có khóa Supabase dành riêng cho máy chủ. Các nút khóa/mở khóa tạm thời bị vô hiệu hóa.
        </div>
      )}

      <div className="mt-6 overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.045]">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-white/[0.06] text-slate-300">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">SĐT</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {accountStates.map(({ profile, locked, verified }) => (
              <tr key={profile.id} className="text-slate-300">
                <td className="px-4 py-3 text-white">{profile.email || '—'}</td>
                <td className="px-4 py-3">{profile.full_name || '—'}</td>
                <td className="px-4 py-3">{profile.phone || '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-200">
                    {profile.role || 'user'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {!verified ? (
                    <span className="text-yellow-300">Chưa xác minh</span>
                  ) : locked ? (
                    <span className="font-semibold text-red-300">Đã khóa</span>
                  ) : (
                    <span className="font-semibold text-green-300">Hoạt động</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {profile.role === 'admin' ? (
                    <span className="text-xs text-slate-500">Không cho khóa Admin</span>
                  ) : profile.role === 'user' && verified ? (
                    <form action={changeAccountStatus} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="user_id" value={profile.id} />
                      <input type="hidden" name="account_action" value={locked ? 'unblock' : 'block'} />
                      <label className="flex items-center gap-1 text-xs text-slate-400">
                        <input type="checkbox" name="confirmed" value="yes" required />
                        Xác nhận
                      </label>
                      <button
                        type="submit"
                        className={locked
                          ? 'rounded-xl border border-green-400/40 px-3 py-2 text-xs font-bold text-green-300 hover:bg-green-400/10'
                          : 'rounded-xl border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-400/10'}
                      >
                        {locked ? 'Mở khóa' : 'Khóa đăng nhập'}
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs text-slate-500">Không thể thao tác</span>
                  )}
                </td>
              </tr>
            ))}
            {!accountStates.length && !usersError && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Chưa có tài khoản.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Khóa đăng nhập qua Supabase Auth không thu hồi ngay các phiên đã đăng nhập. Việc chặn tức thì cần kiểm tra thêm session/RLS ở các chức năng nhạy cảm.
      </p>
    </div>
  );
}
