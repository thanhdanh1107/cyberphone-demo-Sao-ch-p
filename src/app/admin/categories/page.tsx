
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function get(data: FormData, k: string) {
  return String(data.get(k) ?? '').trim();
}

function slugify(s: string) {
  return s.toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70);
}

// THEM, SUA, XOA DANH MUC
async function categoryAction(data: FormData) {
  'use server';

  const db = createSupabaseServerClient();

  const { data: { user } } = await db.auth.getUser();

  if (!user) {
    redirect('/login?redirectTo=/admin/categories');
  }

  const { data: profile } = await db
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    redirect('/');
  }

  const mode = get(data, 'mode');
  const id = get(data, 'id');
  const name = get(data, 'name');
  const description = get(data, 'description');
  const icon = get(data, 'icon') || '📦';

  let message = '';

  if (mode === 'delete') {
    if (!id || get(data, 'confirm') !== 'yes') {
      message = 'Bạn chưa xác nhận xóa.';
    } else {
      const { data: deleted, error } = await db
        .from('categories')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();

      message = error?.code === '23503'
        ? 'Danh mục đang có sản phẩm. Hãy chuyển các sản phẩm sang danh mục khác trước khi xóa.'
        : error?.message ??
          (!deleted ? 'Không tìm thấy danh mục.' : '');
    }

  } else if (
    (mode === 'create' || mode === 'update') &&
    name.length >= 2 &&
    name.length <= 100
  ) {
    const payload = {
      name,
      icon,
      description,
    };

    if (mode === 'create') {
      const { error } = await db
        .from('categories')
        .insert({
          ...payload,
          id: 'cat-' + randomUUID(),
          slug:
            (slugify(name) || 'danh-muc') +
            '-' + randomUUID().slice(0, 8),
        });

      message = error?.message ?? '';

    } else if (id) {
      const { data: updated, error } = await db
        .from('categories')
        .update(payload)
        .eq('id', id)
        .select('id')
        .maybeSingle();

      message = error?.message ??
        (!updated ? 'Không tìm thấy danh mục.' : '');
    } else {
      message = 'Thiếu mã danh mục.';
    }

  } else {
    message = 'Tên danh mục cần dài từ 2 đến 100 ký tự.';
  }

  if (message) {
    redirect(
      '/admin/categories?error=' + encodeURIComponent(message)
    );
  }

  for (const path of [
    '/',
    '/products',
    '/admin/categories',
    '/admin/products',
  ]) {
    revalidatePath(path);
  }

  redirect('/admin/categories?success=1');
}

// BIEU MAU DANH MUC
function Fields({
  category,
}: {
  category?: {
    name: string;
    icon: string | null;
    description: string | null;
  };
}) {
  const style =
    'w-full rounded-xl border border-white/15 bg-[#06101f] p-2 text-white';

  return (
    <div className="grid gap-3">
      <label className="text-sm text-slate-300">
        Tên danh mục
        <input
          className={style}
          name="name"
          required
          minLength={2}
          maxLength={100}
          defaultValue={category?.name ?? ''}
        />
      </label>

      <label className="text-sm text-slate-300">
        Biểu tượng (emoji)
        <input
          className={style}
          name="icon"
          defaultValue={category?.icon ?? '📦'}
        />
      </label>

      <label className="text-sm text-slate-300">
        Mô tả
        <textarea
          className={style}
          name="description"
          rows={2}
          defaultValue={category?.description ?? ''}
        />
      </label>
    </div>
  );
}

// GIAO DIEN QUAN LY DANH MUC
export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
    success?: string;
  };
}) {
  const db = createSupabaseServerClient();

  const { data: categories, error } = await db
    .from('categories')
    .select('id,name,slug,icon,description')
    .order('name');

  if (error) throw new Error(error.message);

  return (
    <div className="space-y-5 text-white">
      <h1 className="text-3xl font-black">
        Quản lý danh mục
      </h1>

      {searchParams?.success && (
        <p className="rounded-xl bg-green-500/10 p-3 text-green-300">
          Đã lưu thay đổi thành công.
        </p>
      )}

      {searchParams?.error && (
        <p className="rounded-xl bg-red-500/10 p-3 text-red-300">
          {searchParams.error}
        </p>
      )}

      <details className="rounded-2xl border border-cyan-400/30 bg-white/[0.045] p-4">
        <summary className="cursor-pointer font-bold text-cyan-300">
          + Thêm danh mục
        </summary>

        <form
          action={categoryAction}
          className="mt-4 max-w-lg space-y-3"
        >
          <input type="hidden" name="mode" value="create" />

          <Fields />

          <button className="rounded-xl bg-blue-600 px-5 py-3 font-bold">
            Lưu danh mục mới
          </button>
        </form>
      </details>

      <div className="grid gap-4 sm:grid-cols-2">
        {(categories ?? []).map((category) => (
          <div
            key={category.id}
            className="rounded-2xl border border-white/10 bg-white/[0.045] p-5"
          >
            <div className="text-3xl">{category.icon}</div>

            <h2 className="mt-2 text-lg font-bold">
              {category.name}
            </h2>

            <p className="text-sm text-slate-400">
              /{category.slug}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              {category.description}
            </p>

            <details className="mt-4">
              <summary className="cursor-pointer text-cyan-300">
                Sửa / Xóa danh mục
              </summary>

              <form
                action={categoryAction}
                className="mt-3 space-y-3"
              >
                <input
                  type="hidden"
                  name="mode"
                  value="update"
                />
                <input
                  type="hidden"
                  name="id"
                  value={category.id}
                />

                <Fields category={category} />

                <button className="rounded-xl bg-blue-600 px-4 py-2 font-bold">
                  Lưu chỉnh sửa
                </button>
              </form>

              <form
                action={categoryAction}
                className="mt-4 space-y-2 border-t border-white/10 pt-3"
              >
                <input
                  type="hidden"
                  name="mode"
                  value="delete"
                />
                <input
                  type="hidden"
                  name="id"
                  value={category.id}
                />

                <label className="flex gap-2 text-xs text-red-300">
                  <input
                    type="checkbox"
                    name="confirm"
                    value="yes"
                    required
                  />
                  Xác nhận xóa danh mục này
                </label>

                <button className="rounded-xl border border-red-500/40 px-4 py-2 text-red-300">
                  Xóa danh mục
                </button>
              </form>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}
