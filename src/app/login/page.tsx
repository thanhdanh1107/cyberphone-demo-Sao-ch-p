
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AuthShell, Input } from '@/components/AuthParts';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(formData: FormData) {
    setLoading(true);
    setError('');

    const email = String(formData.get('email') ?? '');
    const password = String(formData.get('password') ?? '');

    try {
      const supabase = createSupabaseBrowserClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) throw loginError;

      const requestedRedirect =
        new URLSearchParams(window.location.search).get('redirectTo');

      const redirectTo =
        requestedRedirect?.startsWith('/') &&
        !requestedRedirect.startsWith('//')
          ? requestedRedirect
          : '/';

      router.push(redirectTo);
      router.refresh();

    } catch (err) {
      console.error(err);
      setError(
        'Đăng nhập thất bại. Kiểm tra email/mật khẩu hoặc cấu hình Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Đăng nhập Cyberphone"
      subtitle="Truy cập tài khoản để đặt hàng và xem lịch sử đơn hàng."
      icon={<LockKeyhole className="h-7 w-7" />}
    >
      <form action={handleLogin} className="space-y-4">

        <Input
          name="email"
          type="email"
          label="Email"
          defaultValue=""
        />

        <Input
          name="password"
          type="password"
          label="Mật khẩu"
          defaultValue=""
        />

        {error ? (
          <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <button
          disabled={loading}
          className="w-full rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 font-bold text-white shadow-neon disabled:opacity-60"
        >
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>

      </form>

      <p className="mt-5 text-center text-sm text-slate-400">
        Chưa có tài khoản?{' '}
        <Link
          href="/register"
          className="font-bold text-cyan-300"
        >
          Đăng ký
        </Link>
      </p>

    </AuthShell>
  );
}
