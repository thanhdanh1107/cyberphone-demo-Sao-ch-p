
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  Cpu,
  Headphones,
  RefreshCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { ProductVisual } from '@/components/ProductVisual';
import { SectionHeader } from '@/components/SectionHeader';
import { formatCurrency } from '@/lib/utils';
import { recommendProducts } from '@/lib/recommendations';

export const dynamic = 'force-dynamic';

// ==========================================
// TRANG CHU - KET NOI SUPABASE
// ==========================================

export default async function HomePage() {
  const supabase = createSupabaseServerClient();

  const [categoryResult, productResult] = await Promise.all([
    supabase.from('categories').select('*'),
    supabase.from('products').select('*').eq('is_active', true),
  ]);

  if (categoryResult.error) {
    throw new Error(categoryResult.error.message);
  }

  if (productResult.error) {
    throw new Error(productResult.error.message);
  }

  const categories = (categoryResult.data ?? []) as Category[];
  const products = (productResult.data ?? []) as Product[];

  // Lien ket san pham voi danh muc
  const allProducts: Product[] = products.map((product) => ({
    ...product,
    category:
      categories.find((cat) => cat.id === product.category_id) ?? null,
  }));

  // Giu thu tu danh muc nhu giao dien ban dau
  const preferredOrder = [
    'iphone',
    'op-lung',
    'cuong-luc',
    'sac-cap',
    'tai-nghe',
    'apple-watch',
  ];

  const orderedCategories = [...categories].sort((a, b) => {
    const aIndex = preferredOrder.indexOf(a.slug);
    const bIndex = preferredOrder.indexOf(b.slug);

    return (
      (aIndex === -1 ? 999 : aIndex) -
      (bIndex === -1 ? 999 : bIndex)
    );
  });

  // San pham noi bat
  const heroProduct =
    allProducts.find((p) => p.slug === 'iphone-16-pro-256gb') ??
    allProducts[0];

  // Goi y san pham theo danh muc va do pho bien
  const recommendations = recommendProducts(
    heroProduct ?? null,
    allProducts
  );

  // San pham dang giam gia
  const flashSale = allProducts
    .filter(
      (p) =>
        p.sale_price != null &&
        p.sale_price < p.price
    )
    .slice(0, 4);

  console.log(
    'Trang chu Supabase:',
    categories.length,
    'danh muc,',
    allProducts.length,
    'san pham'
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-cyber-bg">
      <Hero heroProduct={heroProduct} />

      <CategoryStrip categories={orderedCategories} />

      {/* GOI Y SAN PHAM */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeader
          icon={
            <Sparkles className="h-8 w-8 fill-cyan-400 text-cyan-400" />
          }
          title="Gợi ý cho bạn"
          subtitle="Sản phẩm nổi bật và liên quan dành cho bạn"
          href="/products"
        />

        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {recommendations.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              badge={index === 0 ? 'Bán chạy' : undefined}
            />
          ))}
        </div>
      </section>

      <FlashSale products={flashSale} />

      <Benefits />
    </div>
  );
}

// ==========================================
// HERO BANNER - IPHONE NOI BAT
// ==========================================

function Hero({ heroProduct }: { heroProduct?: Product }) {
  if (!heroProduct) return null;

  return (
    <section className="relative border-b border-white/10 bg-hero">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(14,165,255,.18),transparent_35%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:min-h-[500px] lg:grid-cols-[0.95fr_1.05fr] lg:px-8 xl:min-h-[540px]">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200">
            <Smartphone className="h-4 w-4" />
            iPhone 16 Pro
          </div>

          {/* GIU NGUYEN FONT DA SUA */}
          <h1
            className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-5xl xl:text-[3.3rem]"
            style={{
              fontFamily: '"Segoe UI", Arial, sans-serif',
            }}
          >
            Đỉnh cao
            <br />
            <span className="text-cyan-300 text-glow">
              Vượt xa mong đợi
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Hiệu năng bứt phá với chip A18 Pro với thiết kế Titan
            tạo trải nghiệm khác biệt dành cho người yêu công nghệ
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-600 px-6 py-3 font-bold text-white shadow-neon"
            >
              Mua ngay
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href={`/products/${heroProduct.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-bold text-white hover:bg-white/10"
            >
              Khám phá thêm
            </Link>
          </div>
        </div>

        <div className="grid items-center gap-4 md:grid-cols-[0.78fr_1.22fr] lg:gap-5">
          <div className="order-2 grid gap-3 sm:grid-cols-3 md:order-1 md:grid-cols-1">
            <Feature
              icon={<Cpu />}
              title="A18 Pro"
              text="Hiệu năng vượt trội"
            />
            <Feature
              icon={<Camera />}
              title="Camera Pro"
              text="Chụp đêm ấn tượng"
            />
            <Feature
              icon={<ShieldCheck />}
              title="Titanium"
              text="Bền bỉ, tinh tế"
            />
          </div>

          <div className="order-1 md:order-2">
            <div className="mx-auto w-full max-w-md rounded-[2rem] border border-cyan-300/20 bg-white/5 p-3 shadow-neon backdrop-blur sm:p-4 lg:max-w-lg">
              <ProductVisual product={heroProduct} size="lg" />

              <div className="mt-4 flex items-end justify-between gap-3 rounded-2xl bg-black/30 p-4">
                <div className="min-w-0">
                  <div className="text-sm text-slate-400">
                    Sản phẩm nổi bật
                  </div>
                  <div className="truncate font-bold text-white">
                    {heroProduct.name}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-xs text-slate-400">
                    Chỉ từ
                  </div>
                  <div className="font-black text-cyan-300">
                    {formatCurrency(
                      heroProduct.sale_price ?? heroProduct.price
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// THONG TIN NOI BAT TRONG HERO
// ==========================================

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="rounded-xl border border-cyan-300/30 bg-cyan-400/10 p-2 text-cyan-200">
        {icon}
      </div>

      <div>
        <div className="text-sm font-bold text-white">{title}</div>
        <div className="text-xs text-slate-400">{text}</div>
      </div>
    </div>
  );
}

// ==========================================
// DANH MUC SAN PHAM TU SUPABASE
// ==========================================

function CategoryStrip({
  categories,
}: {
  categories: Category[];
}) {
  return (
    <section className="mx-auto -mt-6 grid max-w-7xl grid-cols-2 gap-3 px-4 sm:-mt-8 sm:px-6 md:grid-cols-3 lg:grid-cols-6 lg:gap-4 lg:px-8">
      {categories.slice(0, 6).map((category) => (
        <Link
          key={category.id}
          href={`/products?category=${category.slug}`}
          className="glass-panel group rounded-2xl p-3 transition hover:-translate-y-1 hover:border-cyan-300/50 sm:p-4"
        >
          <div className="text-3xl">{category.icon}</div>

          <div className="mt-2 font-bold text-white">
            {category.name}
          </div>

          <div className="mt-1 line-clamp-1 text-xs text-slate-400">
            {category.description}
          </div>
        </Link>
      ))}
    </section>
  );
}

// ==========================================
// FLASH SALE - DU LIEU TU SUPABASE
// ==========================================

function FlashSale({
  products,
}: {
  products: Product[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-red-400/30 bg-gradient-to-r from-red-950/70 via-slate-950 to-blue-950/70 p-5 shadow-[0_0_32px_rgba(255,59,92,.25)]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-red-500/20 p-3 text-cyber-gold">
              <Zap className="h-7 w-7 fill-cyber-gold" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-white">
                Flash Sale
              </h2>

              <p className="text-sm text-slate-400">
                Kết thúc sau:{' '}
                <span className="font-bold text-white">
                  06 : 12 : 45
                </span>
              </p>
            </div>
          </div>

          <Link
            href="/products?sort=sale"
            className="rounded-full border border-cyan-300/40 px-4 py-2 text-sm font-bold text-cyan-200"
          >
            Xem tất cả ưu đãi →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex gap-3 rounded-2xl border border-white/10 bg-black/25 p-3 sm:gap-4"
            >
              <div className="w-28 shrink-0">
                <ProductVisual product={product} size="sm" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-sm font-bold text-white">
                  {product.name}
                </h3>

                <div className="mt-1 text-sm font-black text-red-300">
                  {formatCurrency(
                    product.sale_price ?? product.price
                  )}
                </div>

                <div className="text-xs text-slate-500 line-through">
                  {formatCurrency(product.price)}
                </div>

                <div className="mt-2 h-2 rounded-full bg-white/10">
                  <div className="h-2 w-2/3 rounded-full bg-gradient-to-r from-red-400 to-cyber-red" />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Đã bán{' '}
                  {Math.min(
                    95,
                    Math.max(
                      30,
                      Math.round(product.sold_count / 4)
                    )
                  )}
                  %
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// LOI ICH MUA SAM - GIU NGUYEN
// ==========================================

function Benefits() {
  const items = [
    {
      icon: <Truck />,
      title: 'Miễn phí giao hàng',
      text: 'Cho đơn từ 500.000đ',
    },
    {
      icon: <ShieldCheck />,
      title: 'Bảo hành chính hãng',
      text: 'An tâm mua sắm',
    },
    {
      icon: <RefreshCcw />,
      title: 'Đổi trả 7 ngày',
      text: 'Dễ dàng, nhanh chóng',
    },
    {
      icon: <Headphones />,
      title: 'Hỗ trợ 24/7',
      text: 'Tư vấn tận tâm',
    },
  ];

  return (
    <section className="border-y border-white/10 bg-white/[0.035]">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-8 sm:px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {items.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-4"
          >
            <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">
              {item.icon}
            </div>

            <div>
              <div className="font-bold text-white">
                {item.title}
              </div>

              <div className="text-sm text-slate-400">
                {item.text}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
