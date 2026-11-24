import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const BUCKET = 'product-images';
const MAX_IMAGE_SIZE = 3 * 1024 * 1024;

type CategoryRow = {
  id: string;
  name: string;
};

type ProductRow = {
  id: string;
  category_id: string;
  name: string;
  short_description: string;
  description: string;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
  image_url: string | null;
  is_active: boolean;
};

function field(data: FormData, key: string) {
  return String(data.get(key) ?? '').trim();
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 75);
}

function goError(message: string): never {
  redirect(
    '/admin/products?error=' +
    encodeURIComponent(message)
  );
}

function refreshPages() {
  for (const path of [
    '/',
    '/products',
    '/admin',
    '/admin/products',
  ]) {
    revalidatePath(path);
  }
}

// ==========================================
// THEM, SUA, XOA SAN PHAM
// ==========================================

async function productAction(data: FormData) {
  'use server';

  const db = createSupabaseServerClient();

  // Kiem tra tai khoan
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) {
    redirect('/login?redirectTo=/admin/products');
  }

  // Kiem tra quyen Admin
  const { data: profile, error: profileError } =
    await db
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

  if (profileError || profile?.role !== 'admin') {
    redirect('/');
  }

  const mode = field(data, 'mode');
  const id = field(data, 'id');

  // ========================================
  // XOA SAN PHAM
  // ========================================

  if (mode === 'delete') {
    if (!id || field(data, 'confirm') !== 'yes') {
      goError('Bạn cần xác nhận trước khi xóa.');
    }

    // Xóa bản ghi trước; nếu đang thuộc đơn hàng thì giữ nguyên mọi dữ liệu.
    const { data: deleted, error } = await db
      .from('products')
      .delete()
      .eq('id', id)
      .select('id,image_url')
      .maybeSingle();

    if (error) {
      if (error.code === '23503') {
        goError(
          'Sản phẩm đang liên kết với đơn hàng. ' +
          'Hãy chuyển trạng thái sang Ẩn thay vì xóa.'
        );
      }
      goError(error.message);
    }

    if (!deleted) {
      goError('Không tìm thấy sản phẩm cần xóa.');
    }

    let storageWarning = '';
    const oldImageUrl = deleted.image_url;

    if (oldImageUrl) {
      const baseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '')
        .replace(/\/$/, '');
      const prefix = `${baseUrl}/storage/v1/object/public/${BUCKET}/`;

      // Chỉ xóa ảnh do Cyberphone tải lên, không xóa ảnh mẫu bên ngoài.
      if (baseUrl && oldImageUrl.startsWith(prefix)) {
        const imagePath = oldImageUrl.slice(prefix.length).split('?')[0];
        const isOwnUpload =
          /^products\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i
            .test(imagePath);

        if (isOwnUpload) {
          // Không xóa ảnh nếu còn sản phẩm khác sử dụng cùng URL.
          const { data: sharingProducts, error: sharingError } = await db
            .from('products')
            .select('id')
            .eq('image_url', oldImageUrl)
            .limit(1);

          if (sharingError) {
            storageWarning = 'Đã xóa sản phẩm nhưng chưa kiểm tra được ảnh dùng chung.';
            console.error('Lỗi kiểm tra ảnh dùng chung:', sharingError);
          } else if (!sharingProducts?.length) {
            const { error: removeError } = await db.storage
              .from(BUCKET)
              .remove([imagePath]);

            if (removeError) {
              storageWarning =
                'Đã xóa sản phẩm nhưng chưa xóa được ảnh trên Storage: ' +
                removeError.message;
              console.error('Lỗi xóa ảnh trên Storage:', removeError);
            }
          }
        }
      }
    }

    refreshPages();
    if (storageWarning) {
      redirect('/admin/products?warning=' + encodeURIComponent(storageWarning));
    }
    redirect('/admin/products?success=1');
  }

  // ========================================
  // THEM HOAC SUA SAN PHAM
  // ========================================

  if (mode !== 'create' && mode !== 'update') {
    goError('Thao tác không hợp lệ.');
  }

  if (mode === 'update' && !id) {
    goError('Thiếu mã sản phẩm cần sửa.');
  }

  const name = field(data, 'name');
  const category_id = field(data, 'category_id');

  const short_description =
    field(data, 'short_description') || name;

  const description =
    field(data, 'description') || short_description;

  const price = Number(field(data, 'price'));

  const rawSale = field(data, 'sale_price');

  const sale_price =
    rawSale === '' ? null : Number(rawSale);

  const stock_quantity = Number(
    field(data, 'stock_quantity')
  );

  const is_active =
    field(data, 'is_active') === 'true';

  // Anh cu cua san pham
  let image_url =
    field(data, 'image_url') || null;

  // ========================================
  // KIEM TRA DU LIEU
  // ========================================

  if (
    name.length < 2 ||
    name.length > 200 ||
    !category_id ||
    !Number.isSafeInteger(price) ||
    price < 0 ||
    price > 999999999999 ||
    !Number.isSafeInteger(stock_quantity) ||
    stock_quantity < 0 ||
    (
      sale_price !== null &&
      (
        !Number.isSafeInteger(sale_price) ||
        sale_price < 0 ||
        sale_price > price
      )
    )
  ) {
    goError(
      'Thông tin sản phẩm không hợp lệ. ' +
      'Hãy kiểm tra tên, giá bán và số lượng tồn kho.'
    );
  }

  // Kiem tra danh muc ton tai
  const { data: category, error: categoryError } =
    await db
      .from('categories')
      .select('id')
      .eq('id', category_id)
      .maybeSingle();

  if (categoryError || !category) {
    goError('Danh mục sản phẩm không tồn tại.');
  }

  // ========================================
  // TAI ANH LEN SUPABASE STORAGE
  // ========================================

  const imageFile = data.get('image_file');

  if (
    imageFile instanceof File &&
    imageFile.size > 0
  ) {
    const allowedTypes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    const extension =
      allowedTypes[imageFile.type];

    if (!extension) {
      goError(
        'Ảnh không hợp lệ. Chỉ cho phép JPG, PNG hoặc WebP.'
      );
    }

    if (imageFile.size > MAX_IMAGE_SIZE) {
      goError('Dung lượng ảnh không được vượt quá 3 MB.');
    }

    // Tao ten anh rieng de khong trung
    const filePath =
      'products/' +
      randomUUID() +
      '.' +
      extension;

    // Tai anh tu may tinh len Storage
    const { error: uploadError } = await db.storage
      .from(BUCKET)
      .upload(
        filePath,
        await imageFile.arrayBuffer(),
        {
          contentType: imageFile.type,
          cacheControl: '3600',
          upsert: false,
        }
      );

    if (uploadError) {
      console.error('Loi upload:', uploadError);

      goError(
        'Không thể tải ảnh lên Supabase: ' +
        uploadError.message
      );
    }

    // Lay duong dan anh cong khai
    const { data: imageData } = db.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    image_url = imageData.publicUrl;
  }

  // ========================================
  // DU LIEU LUU VAO DATABASE
  // ========================================

  const payload = {
    name,
    category_id,
    short_description,
    description,
    price,
    sale_price,
    stock_quantity,
    image_url,
    is_active,
  };

  // THEM SAN PHAM MOI
  if (mode === 'create') {
    const slug =
      (slugify(name) || 'san-pham') +
      '-' +
      randomUUID().slice(0, 8);

    const { error } = await db
      .from('products')
      .insert({
        ...payload,
        id: 'p-' + randomUUID(),
        slug,
      });

    if (error) {
      goError('Không thể thêm sản phẩm: ' + error.message);
    }
  }

  // SUA SAN PHAM
  if (mode === 'update') {
    const { data: updated, error } = await db
      .from('products')
      .update(payload)
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      goError('Không thể sửa sản phẩm: ' + error.message);
    }

    if (!updated) {
      goError('Không tìm thấy sản phẩm cần sửa.');
    }
  }

  refreshPages();
  redirect('/admin/products?success=1');
}

// ==========================================
// BIEU MAU SAN PHAM
// ==========================================

function ProductFields({
  product,
  categories,
}: {
  product?: ProductRow;
  categories: CategoryRow[];
}) {
  const input =
    'mt-1 w-full rounded-xl border border-white/15 ' +
    'bg-[#06101f] px-3 py-2 text-white ' +
    'outline-none focus:border-cyan-400';

  return (
    <div className="grid gap-4 sm:grid-cols-2">

      {/* TEN SAN PHAM */}
      <label className="text-sm text-slate-300">
        Tên sản phẩm
        <input
          className={input}
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={200}
          defaultValue={product?.name ?? ''}
        />
      </label>

      {/* DANH MUC */}
      <label className="text-sm text-slate-300">
        Danh mục
        <select
          className={input}
          name="category_id"
          required
          defaultValue={product?.category_id ?? ''}
        >
          <option value="" disabled>
            Chọn danh mục
          </option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
            </option>
          ))}
        </select>
      </label>

      {/* GIA GOC */}
      <label className="text-sm text-slate-300">
        Giá gốc (đ)
        <input
          className={input}
          name="price"
          type="number"
          min={0}
          step={1}
          required
          defaultValue={product?.price ?? ''}
        />
      </label>

      {/* GIA KHUYEN MAI */}
      <label className="text-sm text-slate-300">
        Giá khuyến mãi (có thể bỏ trống)
        <input
          className={input}
          name="sale_price"
          type="number"
          min={0}
          step={1}
          defaultValue={product?.sale_price ?? ''}
        />
      </label>

      {/* TON KHO */}
      <label className="text-sm text-slate-300">
        Số lượng tồn
        <input
          className={input}
          name="stock_quantity"
          type="number"
          min={0}
          step={1}
          required
          defaultValue={product?.stock_quantity ?? 0}
        />
      </label>

      {/* TRANG THAI */}
      <label className="text-sm text-slate-300">
        Trạng thái
        <select
          className={input}
          name="is_active"
          defaultValue={
            product?.is_active === false
              ? 'false'
              : 'true'
          }
        >
          <option value="true">
            Đang bán
          </option>

          <option value="false">
            Ẩn sản phẩm
          </option>
        </select>
      </label>

      {/* MO TA NGAN */}
      <label className="text-sm text-slate-300 sm:col-span-2">
        Mô tả ngắn
        <input
          className={input}
          name="short_description"
          defaultValue={
            product?.short_description ?? ''
          }
        />
      </label>

      {/* MO TA CHI TIET */}
      <label className="text-sm text-slate-300 sm:col-span-2">
        Mô tả chi tiết
        <textarea
          className={input}
          name="description"
          rows={3}
          defaultValue={product?.description ?? ''}
        />
      </label>

      {/* ===================================
          CHON ANH TU MAY TINH
          =================================== */}
      <div className="sm:col-span-2">

        <p className="mb-2 text-sm font-semibold text-cyan-300">
          Ảnh sản phẩm
        </p>

        {/* Luu duong dan anh cu */}
        <input
          type="hidden"
          name="image_url"
          value={product?.image_url ?? ''}
        />

        {/* XEM ANH HIEN TAI */}
        {product?.image_url && (
          <div className="mb-3 rounded-xl border border-white/10 bg-black/20 p-3">
            <p className="mb-2 text-xs text-slate-400">
              Ảnh hiện tại:
            </p>

            <img
              src={product.image_url}
              alt={product.name}
              className="h-32 w-32 rounded-lg object-contain"
            />
          </div>
        )}

        {/* NUT CHON ANH */}
        <input
          type="file"
          name="image_file"
          accept="image/jpeg,image/png,image/webp"
          className="block w-full rounded-xl border border-cyan-400/30 bg-[#06101f] p-3 text-sm text-white file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:font-bold file:text-white"
        />

        <p className="mt-2 text-xs text-slate-400">
          Chọn ảnh JPG, PNG hoặc WebP từ máy tính.
          Dung lượng tối đa 3 MB.
        </p>

        {product && (
          <p className="mt-1 text-xs text-cyan-300">
            Để trống nếu muốn giữ ảnh hiện tại.
            Chọn ảnh khác nếu muốn thay ảnh mới.
          </p>
        )}
      </div>

    </div>
  );
}

// ==========================================
// TRANG QUAN LY SAN PHAM
// ==========================================

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
    success?: string;
    warning?: string;
  };
}) {
  const db = createSupabaseServerClient();

  // Lay san pham va danh muc
  const [productsResult, categoriesResult] =
    await Promise.all([
      db
        .from('products')
        .select(
          'id,category_id,name,short_description,description,price,sale_price,stock_quantity,image_url,is_active'
        )
        .order('created_at', {
          ascending: false,
        }),

      db
        .from('categories')
        .select('id,name')
        .order('name'),
    ]);

  if (productsResult.error) {
    throw new Error(productsResult.error.message);
  }

  if (categoriesResult.error) {
    throw new Error(categoriesResult.error.message);
  }

  const products =
    (productsResult.data ?? []) as ProductRow[];

  const categories =
    (categoriesResult.data ?? []) as CategoryRow[];

  return (
    <div className="space-y-5 text-white">

      {/* TIEU DE */}
      <div>
        <h1 className="text-3xl font-black">
          Quản lý sản phẩm
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Thêm, sửa, ẩn hoặc xóa sản phẩm.
          Ảnh được lưu trên Supabase Storage.
        </p>
      </div>

      {/* THONG BAO THANH CONG */}
      {searchParams?.success && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
          Đã lưu thay đổi thành công!
        </div>
      )}

      {/* CANH BAO: SAN PHAM DA XOA NHUNG ANH CHUA XOA DUOC */}
      {searchParams?.warning && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-300">
          {searchParams.warning}
        </div>
      )}

      {/* THONG BAO LOI */}
      {searchParams?.error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {searchParams.error}
        </div>
      )}

      {/* ===================================
          THEM SAN PHAM MOI
          =================================== */}
      <details className="rounded-2xl border border-cyan-400/30 bg-white/[0.045] p-4">

        <summary className="cursor-pointer font-bold text-cyan-300">
          + Thêm sản phẩm mới
        </summary>

        <form
          action={productAction}
          className="mt-5 space-y-5"
        >
          <input
            type="hidden"
            name="mode"
            value="create"
          />

          <ProductFields categories={categories} />

          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-bold text-white hover:opacity-90"
          >
            Lưu sản phẩm mới
          </button>
        </form>
      </details>

      {/* ===================================
          DANH SACH SAN PHAM
          =================================== */}
      <div className="space-y-3">

        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"
          >

            <div className="flex flex-wrap items-center justify-between gap-4">

              {/* THONG TIN SAN PHAM */}
              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/20">

                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl">📦</span>
                  )}

                </div>

                <div className="min-w-0">
                  <h2 className="font-bold text-white">
                    {product.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    {
                      categories.find(
                        (category) =>
                          category.id === product.category_id
                      )?.name ?? '-'
                    }
                  </p>

                  <p className="text-sm text-cyan-300">
                    {formatCurrency(
                      product.sale_price ?? product.price
                    )}
                    {' · Tồn: '}
                    {product.stock_quantity}
                  </p>

                  {!product.is_active && (
                    <p className="text-xs font-bold text-red-300">
                      Sản phẩm đang ẩn
                    </p>
                  )}
                </div>
              </div>

              {/* NUT MO BIEU MAU SUA */}
              <details className="w-full sm:w-auto sm:min-w-[220px]">

                <summary className="cursor-pointer rounded-xl border border-cyan-400/30 px-4 py-2 text-center text-sm text-cyan-300 hover:bg-cyan-400/10">
                  Sửa / Thay ảnh / Ẩn / Xóa
                </summary>

                <div className="mt-3 rounded-xl border border-white/10 bg-[#0b1425] p-4 sm:w-[480px] sm:max-w-[80vw]">

                  {/* SUA SAN PHAM */}
                  <form
                    action={productAction}
                    className="space-y-4"
                  >
                    <input
                      type="hidden"
                      name="mode"
                      value="update"
                    />

                    <input
                      type="hidden"
                      name="id"
                      value={product.id}
                    />

                    <ProductFields
                      product={product}
                      categories={categories}
                    />

                    <button
                      type="submit"
                      className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 font-bold text-white"
                    >
                      Lưu chỉnh sửa
                    </button>
                  </form>

                  {/* XOA SAN PHAM */}
                  <form
                    action={productAction}
                    className="mt-5 space-y-3 border-t border-white/10 pt-5"
                  >
                    <input
                      type="hidden"
                      name="mode"
                      value="delete"
                    />

                    <input
                      type="hidden"
                      name="id"
                      value={product.id}
                    />

                    <label className="flex items-center gap-2 text-xs text-red-300">
                      <input
                        type="checkbox"
                        name="confirm"
                        value="yes"
                        required
                      />
                      Xác nhận xóa vĩnh viễn sản phẩm này
                    </label>

                    <button
                      type="submit"
                      className="rounded-xl border border-red-500/40 px-4 py-2 text-sm font-bold text-red-300 hover:bg-red-500/10"
                    >
                      Xóa sản phẩm
                    </button>
                  </form>

                </div>
              </details>

            </div>
          </div>
        ))}

        {products.length === 0 && (
          <p className="rounded-xl border border-white/10 p-5 text-slate-400">
            Chưa có sản phẩm nào trong hệ thống.
          </p>
        )}

      </div>
    </div>
  );
}