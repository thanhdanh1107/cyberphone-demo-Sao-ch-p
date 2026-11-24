'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AuthShell, Input } from '@/components/AuthParts';

export default function RegisterPage() {
  const router = useRouter();

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(formData: FormData) {
    setLoading(true);
    setError('');
    setSuccess('');

    const fullName = String(
      formData.get('full_name') ?? ''
    ).trim();

    const phone = String(
      formData.get('phone') ?? ''
    ).trim();

    const email = String(
      formData.get('email') ?? ''
    ).trim().toLowerCase();

    const password = String(
      formData.get('password') ?? ''
    );

    if (!fullName || !email || !password) {
      setError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu.');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();

      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              window.location.origin + '/login',
            data: {
              full_name: fullName,
              phone: phone,
            },
          },
        });

      if (signUpError) {
        throw signUpError;
      }

      if (data.session) {
        router.replace('/');
        router.refresh();
        return;
      }

      setSuccess(
        'Yêu cầu đăng ký đã được tiếp nhận. ' +
        'Nếu tài khoản được tạo thành công, ' +
        'hãy kiểm tra email để xác nhận trước khi đăng nhập.'
      );
    } catch (err) {
      console.error('Lỗi đăng ký:', err);

      const message =
        err instanceof Error ? err.message : '';

      if (
        message.includes('email_address_not_authorized') ||
        message.includes('Email address not authorized')
      ) {
        setError(
          'Email chưa được Supabase cho phép nhận thư. ' +
          'Hãy thử email thuộc tài khoản quản lý dự án.'
        );
      } else if (message.toLowerCase().includes('rate limit')) {
        setError(
          'Supabase đã giới hạn số lần gửi email. ' +
          'Vui lòng thử lại sau.'
        );
      } else {
        setError(
          message || 'Đăng ký thất bại. Vui lòng thử lại.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Tạo tài khoản"
      subtitle="Đăng ký để mua hàng, đánh giá sản phẩm và nhận gợi ý."
      icon={<UserPlus className="h-7 w-7" />}
    >
      <form action={handleRegister} className="space-y-4">
        <Input
          name="full_name"
          type="text"
          label="Họ và tên"
        />

        <Input
          name="phone"
          type="tel"
          label="Số điện thoại"
        />

        <Input
          name="email"
          type="email"
          label="Email"
        />

        <Input
          name="password"
          type="password"
          label="Mật khẩu"
        />

        {error && (
          <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-2xl border border-green-400/30 bg-green-500/10 p-3 text-sm text-green-200">
            {success}
          </div>
        )}

        <button
          disabled={loading || Boolean(success)}
          className="w-full rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 font-bold text-white shadow-neon disabled:opacity-60"
        >
          {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-400">
        Đã có tài khoản?{' '}
        <Link
          href="/login"
          className="font-bold text-cyan-300"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthShell>
  );
}