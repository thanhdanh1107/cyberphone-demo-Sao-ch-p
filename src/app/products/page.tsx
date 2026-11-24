import Link from 'next/link';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

type SearchParams = {
  q?: string | string[];
  category?: string | string[];
  sort?: string | string[];
};

function first(value?: string | string[]): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const supabase = createSupabaseServerClient();

  const [productsResult, categoriesResult] = await Promise.all([
    supabase.from('products').select('*').eq('is_active', true),
    supabase.from('categories').select('*'),
  ]);

  if (productsResult.error) {
    throw new Error(productsResult.error.message);
  }
  if (categoriesResult.error) {
    throw new Error(categoriesResult.error.message);
  }

  const categories = (categoriesResult.data ?? []) as Category[];
  const products = (productsResult.data ?? []) as Product[];

  const query = first(searchParams?.q).trim();
  const categorySlug = first(searchParams?.category).trim();
  const sort = first(searchParams?.sort).trim();

  const selectedCategory = categories.find(
    (category) => category.slug === categorySlug
  );

  const buildUrl = (values: {
    category?: string;
    q?: string;
    sort?: string;
  }) => {
    const params = new URLSearchParams();
    const finalCategory = values.category ?? categorySlug;
    const finalQuery = values.q ?? query;
    const finalSort = values.sort ?? sort;

    if (finalCategory) params.set('category', finalCategory);
    if (finalQuery) params.set('q', finalQuery);
    if (finalSort) params.set('sort', finalSort);

    const paramsText = params.toString();
    return paramsText ? `/products?${paramsText}` : '/products';
  };

  const normalizedQuery = query.toLocaleLowerCase('vi-VN');

  let filteredProducts: Product[] = products
    .filter((product) => {
      if (categorySlug && product.category_id !== selectedCategory?.id) {
        return false;
      }

      if (normalizedQuery) {
        const searchable = [
          product.name,
          product.short_description,
          product.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('vi-VN');

        if (!searchable.includes(normalizedQuery)) return false;
      }

      if (
        sort === 'sale' &&
        !(product.sale_price != null && product.sale_price < product.price)
      ) {
        return false;
      }

      return true;
    })
    .map((product) => ({
      ...product,
      category:
        categories.find((category) => category.id === product.category_id) ??
        null,
    }));

  if (sort === 'price-asc') {
    filteredProducts.sort(
      (a, b) =>
        (a.sale_price ?? a.price) - (b.sale_price ?? b.price)
    );
  } else if (sort === 'price-desc') {
    filteredProducts.sort(
      (a, b) =>
        (b.sale_price ?? b.price) - (a.sale_price ?? a.price)
    );
  } else if (sort === 'newest') {
    filteredProducts.sort((a, b) =>
      String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
    );
  } else {
    filteredProducts.sort(
      (a, b) =>
        b.sold_count * 3 + b.view_count -
        (a.sold_count * 3 + a.view_count)
    );
  }

  return (
    <main className="min-h-screen bg-cyber-bg">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
            <Sparkles className="h-4 w-4" /> Cyberphone Store
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">
            {selectedCategory?.name ?? 'Tất cả sản phẩm'}
          </h1>
          <p className="mt-2 text-slate-400">
            Khám phá iPhone và phụ kiện với mức giá phù hợp.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <Link
            href={buildUrl({ category: '' })}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              !categorySlug
                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                : 'border-white/10 bg-white/[0.045] text-slate-300 hover:text-white'
            }`}
          >
            Tất cả
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildUrl({ category: category.slug })}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                categorySlug === category.slug
                  ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                  : 'border-white/10 bg-white/[0.045] text-slate-300 hover:text-white'
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>

        <div className="mb-7 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form action="/products" className="flex w-full gap-2 lg:max-w-lg">
              {categorySlug && (
                <input type="hidden" name="category" value={categorySlug} />
              )}
              {sort && <input type="hidden" name="sort" value={sort} />}
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Tìm tên sản phẩm, iPhone, phụ kiện..."
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
              />
              <button
                type="submit"
                aria-label="Tìm kiếm sản phẩm"
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-4 text-white"
              >
                <Search className="h-5 w-5" />
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              <span className="mr-1 text-slate-400">Sắp xếp:</span>
              {[
                { value: '', label: 'Phổ biến' },
                { value: 'newest', label: 'Mới nhất' },
                { value: 'price-asc', label: 'Giá tăng' },
                { value: 'price-desc', label: 'Giá giảm' },
                { value: 'sale', label: 'Khuyến mãi' },
              ].map((option) => (
                <Link
                  key={option.value}
                  href={buildUrl({ sort: option.value })}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    sort === option.value
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                      : 'border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <p className="mb-4 text-sm text-slate-400">
          Tìm thấy <span className="font-bold text-cyan-300">{filteredProducts.length}</span> sản phẩm
          {query ? ` cho “${query}”` : ''}.
        </p>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/[0.045] px-6 py-16 text-center">
            <p className="text-xl font-bold text-white">
              Không tìm thấy sản phẩm phù hợp
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Hãy thử tìm từ khóa khác hoặc chọn danh mục khác.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-5 py-3 font-bold text-white"
            >
              Xem tất cả sản phẩm
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
