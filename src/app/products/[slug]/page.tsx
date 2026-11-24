import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ArrowLeft, CheckCircle2, ShoppingCart, Star } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { ProductVisual } from '@/components/ProductVisual';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/SectionHeader';
import { formatCurrency } from '@/lib/utils';
import { recommendProducts } from '@/lib/recommendations';
import { AddToCartButton } from '@/components/AddToCartButton';
import { ViewHistoryTracker } from '@/components/ViewHistoryTracker';

export const dynamic = 'force-dynamic';

type ReviewRow = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  content: string;
  created_at: string;
  is_visible: boolean;
};

// Luu danh gia bang Server Action (nguoi dung phai dang nhap).
async function saveReview(formData: FormData) {
  'use server';

  const supabase = createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/login?redirectTo=/products');
  }

  const productId = String(formData.get('product_id') ?? '').trim();
  const rating = Number(formData.get('rating'));
  const content = String(formData.get('content') ?? '').trim();

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id,slug')
    .eq('id', productId)
    .eq('is_active', true)
    .maybeSingle();

  if (productError || !product) {
    redirect('/products');
  }

  const productPath = `/products/${product.slug}`;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    redirect(`${productPath}?reviewError=${encodeURIComponent('Số sao phải từ 1 đến 5.')}`);
  }
  if (content.length < 3 || content.length > 500) {
    redirect(`${productPath}?reviewError=${encodeURIComponent('Nhận xét phải dài từ 3 đến 500 ký tự.')}`);
  }

  // UNIQUE(product_id, user_id): moi tai khoan 1 danh gia / san pham.
  // Upsert cho phep sua lai danh gia da gui.
  const { error: saveError } = await supabase
    .from('reviews')
    .upsert({
      product_id: product.id,
      user_id: user.id,
      rating,
      content,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'product_id,user_id' });

  if (saveError) {
    redirect(`${productPath}?reviewError=${encodeURIComponent(saveError.message)}`);
  }

  revalidatePath(productPath);
  revalidatePath('/products');
  revalidatePath('/');
  redirect(`${productPath}?reviewSuccess=1`);
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { reviewSuccess?: string; reviewError?: string };
}) {
  const supabase = createSupabaseServerClient();

  const [productsResult, categoriesResult] = await Promise.all([
    supabase.from('products').select('*').eq('is_active', true),
    supabase.from('categories').select('*'),
  ]);

  if (productsResult.error) throw new Error(productsResult.error.message);
  if (categoriesResult.error) throw new Error(categoriesResult.error.message);

  const categories = (categoriesResult.data ?? []) as Category[];
  const allProducts: Product[] = ((productsResult.data ?? []) as Product[]).map((item) => ({
    ...item,
    category: categories.find((c) => c.id === item.category_id) ?? null,
  }));
  const product = allProducts.find((item) => item.slug === params.slug);
  if (!product) notFound();

  const [reviewResult, userResult] = await Promise.all([
    supabase
      .from('reviews')
      .select('id,product_id,user_id,rating,content,created_at,is_visible')
      .eq('product_id', product.id)
      .eq('is_visible', true)
      .order('created_at', { ascending: false }),
    supabase.auth.getUser(),
  ]);

  if (reviewResult.error) throw new Error(reviewResult.error.message);
  const reviews = (reviewResult.data ?? []) as ReviewRow[];
  const user = userResult.data.user;
  // Review an khong hien cho khach khac, nhung chu review van duoc sua.
  const ownReviewResult = user
    ? await supabase
        .from('reviews')
        .select('id,product_id,user_id,rating,content,created_at,is_visible')
        .eq('product_id', product.id)
        .eq('user_id', user.id)
        .maybeSingle()
    : null;
  if (ownReviewResult?.error) throw new Error(ownReviewResult.error.message);
  const ownReview = (ownReviewResult?.data ?? undefined) as ReviewRow | undefined;
  const realRatingCount = reviews.length;
  const realRatingAverage = realRatingCount > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / realRatingCount
    : 0;
  // Lich su xem cua chinh tai khoan hien tai, doc theo thoi gian moi nhat.
  // Supabase RLS chi cho phep tai khoan xem lich su cua minh.
  const viewedCategoryIds: string[] = [];

  if (user) {
    const { data: historyRows, error: historyError } = await supabase
      .from('view_history')
      .select('product_id')
      .eq('user_id', user.id)
      .order('viewed_at', { ascending: false })
      .limit(100);

    if (historyError) {
      console.error('Khong the doc lich su xem:', historyError.message);
    } else {
      const categoryByProductId = new Map(
        allProducts.map((item) => [item.id, item.category_id])
      );

      for (const historyRow of historyRows ?? []) {
        const categoryId = categoryByProductId.get(historyRow.product_id);
        if (categoryId) viewedCategoryIds.push(categoryId);
      }
    }
  }

  const recommendations = recommendProducts(
    product,
    allProducts,
    viewedCategoryIds
  );

  return (
    <div className="min-h-screen bg-cyber-bg">
      {/* Ghi nhan 1 lan / san pham / 30 phut trong phien trinh duyet. */}
      {user && <ViewHistoryTracker productId={product.id} userId={user.id} />}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/products" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-100">
          <ArrowLeft className="h-4 w-4" /> Quay lại sản phẩm
        </Link>

        <section className="grid gap-6 lg:grid-cols-[.95fr_1.05fr] lg:gap-8">
          <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-3 shadow-card sm:p-5">
            <ProductVisual product={product} size="lg" />
          </div>
          <div>
            <div className="mb-3 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm font-semibold text-cyan-200">{product.category?.name}</div>
            <h1 className="text-3xl font-black leading-tight text-white sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-base text-slate-300 sm:text-lg">{product.short_description}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-300">
              <Star className="h-5 w-5 fill-cyber-gold text-cyber-gold" />
              <span className="font-bold text-white">{realRatingAverage.toFixed(1)}</span>
              <span>({realRatingCount} đánh giá thực tế)</span>
              <span>· Đã bán {product.sold_count}</span>
            </div>
            <div className="mt-6 rounded-3xl border border-cyan-400/20 bg-cyan-400/5 p-5">
              <div className="text-3xl font-black text-white sm:text-4xl">{formatCurrency(product.sale_price ?? product.price)}</div>
              {product.sale_price ? <div className="mt-1 text-slate-500 line-through">{formatCurrency(product.price)}</div> : null}
              <p className="mt-3 text-sm text-slate-400">Tồn kho: {product.stock_quantity} sản phẩm</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <AddToCartButton product={product} />
              <Link href="/cart" className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-6 py-3 font-bold text-white hover:bg-white/10">
                <ShoppingCart className="h-5 w-5" /> Xem giỏ hàng
              </Link>
            </div>
            <div className="mt-8 grid gap-3 min-[420px]:grid-cols-2">
              {Object.entries(product.specs ?? {}).map(([key, value]) => (
                <div key={key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="text-xs uppercase tracking-widest text-slate-500">{key}</div>
                  <div className="mt-1 font-bold text-white">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-2xl font-bold text-white">Mô tả sản phẩm</h2>
          <p className="mt-3 leading-8 text-slate-300">{product.description}</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {['Hàng chính hãng VN/A', 'Bảo hành theo chính sách Apple', 'Đổi trả trong 7 ngày'].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl bg-black/20 p-4 text-sm text-slate-300">
                <CheckCircle2 className="h-5 w-5 text-cyan-300" /> {item}
              </div>
            ))}
          </div>
        </section>

        {/* DANH GIA SAN PHAM */}
        <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6" id="reviews">
          <h2 className="text-2xl font-bold text-white">Đánh giá sản phẩm</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-slate-300">
            <Star className="h-6 w-6 fill-cyber-gold text-cyber-gold" />
            <span className="text-xl font-black text-white">{realRatingAverage.toFixed(1)}/5</span>
            <span>· {realRatingCount} nhận xét</span>
          </div>

          {searchParams?.reviewSuccess && (
            <p className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
              Đã lưu đánh giá thành công!
            </p>
          )}
          {searchParams?.reviewError && (
            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
              {searchParams.reviewError}
            </p>
          )}

          {user ? (
            <form action={saveReview} className="mt-6 space-y-4 rounded-2xl border border-cyan-400/20 bg-black/20 p-4 sm:p-5">
              <h3 className="font-bold text-white">{ownReview ? 'Chỉnh sửa đánh giá của bạn' : 'Viết đánh giá của bạn'}</h3>
              {ownReview && !ownReview.is_visible && (
                <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-200">
                  Đánh giá của bạn đang bị ẩn. Bạn vẫn có thể sửa nội dung, nhưng chỉ Admin mới có quyền hiện lại.
                </p>
              )}
              <input type="hidden" name="product_id" value={product.id} />
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-300">Chọn số sao</p>
                <div className="flex flex-wrap gap-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <label key={rating} className="cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        value={rating}
                        required
                        defaultChecked={(ownReview?.rating ?? 5) === rating}
                        className="peer sr-only"
                      />
                      <span className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-sm text-slate-300 peer-checked:border-cyan-400 peer-checked:bg-cyan-400/15 peer-checked:text-cyan-200">
                        {rating} <Star className="h-4 w-4 fill-cyber-gold text-cyber-gold" />
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="text-sm font-semibold text-slate-300">Nhận xét của bạn</span>
                <textarea
                  name="content"
                  required
                  minLength={3}
                  maxLength={500}
                  rows={3}
                  defaultValue={ownReview?.content ?? ''}
                  placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#06101f] px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </label>
              <button type="submit" className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 font-bold text-white">
                {ownReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
              </button>
              <p className="text-xs text-slate-400">Mỗi tài khoản được đánh giá một lần cho mỗi sản phẩm và có thể chỉnh sửa sau.</p>
            </form>
          ) : (
            <p className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
              Vui lòng <Link className="font-bold text-cyan-300 underline" href={`/login?redirectTo=${encodeURIComponent(`/products/${product.slug}`)}`}>đăng nhập</Link> để viết đánh giá.
            </p>
          )}

          <div className="mt-7 space-y-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white">{review.user_id === user?.id ? 'Đánh giá của bạn' : 'Khách hàng'}</p>
                  <span className="text-xs text-slate-400">{new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${star <= review.rating ? 'fill-cyber-gold text-cyber-gold' : 'text-slate-600'}`}
                    />
                  ))}
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">{review.content}</p>
              </article>
            ))}
            {reviews.length === 0 && (
              <p className="rounded-xl border border-white/10 p-4 text-sm text-slate-400">
                Chưa có đánh giá thực tế cho sản phẩm này. Hãy là người đầu tiên nhận xét!
              </p>
            )}
          </div>
        </section>

        <section className="mt-12">
          <SectionHeader title="Gợi ý sản phẩm liên quan" subtitle="Dựa trên danh mục, độ phổ biến và hành vi xem sản phẩm" href="/products" linkLabel="Xem thêm" />
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {recommendations.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
