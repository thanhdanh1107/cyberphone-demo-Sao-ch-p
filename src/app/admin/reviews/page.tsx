import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Star } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type ReviewRow = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  content: string;
  created_at: string;
  is_visible: boolean;
  products: { name: string; slug: string } | null;
};

function goError(message: string): never {
  redirect('/admin/reviews?error=' + encodeURIComponent(message));
}

// Chi admin moi duoc an, hien, xoa danh gia.
async function moderateReview(formData: FormData) {
  'use server';

  const supabase = createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login?redirectTo=/admin/reviews');

  const { data: profile, error: roleError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (roleError || profile?.role !== 'admin') redirect('/');

  const reviewId = String(formData.get('review_id') ?? '').trim();
  const action = String(formData.get('action') ?? '').trim();
  if (!reviewId || !['hide', 'show', 'delete'].includes(action)) {
    goError('Thao tác không hợp lệ.');
  }
  if (action === 'delete' && formData.get('confirm') !== 'yes') {
    goError('Cần xác nhận trước khi xóa đánh giá.');
  }

  const { data: review, error: readError } = await supabase
    .from('reviews')
    .select('id,product_id,is_visible')
    .eq('id', reviewId)
    .maybeSingle();
  if (readError) goError(readError.message);
  if (!review) goError('Không tìm thấy đánh giá.');

  if (action === 'delete') {
    const { data: deleted, error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)
      .select('id')
      .maybeSingle();
    if (error) goError('Không thể xóa đánh giá: ' + error.message);
    if (!deleted) goError('Không thể xóa đánh giá. Kiểm tra quyền truy cập.');
  } else {
    const visible = action === 'show';
    if (review.is_visible === visible) {
      goError(visible ? 'Đánh giá đã được hiển thị.' : 'Đánh giá đã được ẩn.');
    }
    const { data: updated, error } = await supabase
      .from('reviews')
      .update({ is_visible: visible })
      .eq('id', reviewId)
      .eq('is_visible', review.is_visible)
      .select('id')
      .maybeSingle();
    if (error) goError('Không thể đổi trạng thái: ' + error.message);
    if (!updated) goError('Không cập nhật được đánh giá. Vui lòng tải lại trang.');
  }

  // Cap nhat trang quan tri, diem sao va trang chi tiet.
  const { data: product } = await supabase
    .from('products')
    .select('slug')
    .eq('id', review.product_id)
    .maybeSingle();
  revalidatePath('/admin/reviews');
  revalidatePath('/products');
  revalidatePath('/');
  if (product?.slug) revalidatePath(`/products/${product.slug}`);

  redirect('/admin/reviews?success=1');
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams?: { error?: string; success?: string };
}) {
  const supabase = createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login?redirectTo=/admin/reviews');

  const { data: profile, error: roleError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (roleError || profile?.role !== 'admin') redirect('/');

  const { data, error } = await supabase
    .from('reviews')
    .select('id,product_id,user_id,rating,content,created_at,is_visible,products(name,slug)')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Không thể tải đánh giá: ' + error.message);
  const reviews = (data ?? []) as unknown as ReviewRow[];

  return (
    <div>
      <h1 className="text-3xl font-black text-white sm:text-4xl">Quản lý đánh giá</h1>
      <p className="mt-2 text-slate-400">Theo dõi, ẩn/hiện và xóa phản hồi của khách hàng đối với sản phẩm.</p>

      {searchParams?.success && (
        <p className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
          Đã cập nhật đánh giá thành công!
        </p>
      )}
      {searchParams?.error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
          {searchParams.error}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-bold text-white">{review.products?.name ?? 'Sản phẩm'}</div>
                <div className="mt-2 flex gap-1 text-cyber-gold">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-cyber-gold" />
                  ))}
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-slate-300">{review.content}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-500">{formatDate(review.created_at)}</div>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  review.is_visible
                    ? 'bg-green-500/10 text-green-300'
                    : 'bg-red-500/10 text-red-300'
                }`}>
                  {review.is_visible ? 'Đang hiển thị' : 'Đang ẩn'}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              <form action={moderateReview}>
                <input type="hidden" name="review_id" value={review.id} />
                <input type="hidden" name="action" value={review.is_visible ? 'hide' : 'show'} />
                <button type="submit" className="rounded-xl border border-cyan-400/30 px-4 py-2 text-sm font-bold text-cyan-300 hover:bg-cyan-400/10">
                  {review.is_visible ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                </button>
              </form>

              <form action={moderateReview} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="review_id" value={review.id} />
                <input type="hidden" name="action" value="delete" />
                <label className="flex items-center gap-2 text-xs text-red-300">
                  <input type="checkbox" name="confirm" value="yes" required />
                  Xác nhận xóa
                </label>
                <button type="submit" className="rounded-xl border border-red-500/40 px-4 py-2 text-sm font-bold text-red-300 hover:bg-red-500/10">
                  Xóa vĩnh viễn
                </button>
              </form>
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="rounded-3xl border border-white/10 p-10 text-center text-slate-400">
            Chưa có đánh giá.
          </div>
        )}
      </div>
    </div>
  );
}
