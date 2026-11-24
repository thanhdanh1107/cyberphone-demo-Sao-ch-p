
import type { Product } from './types';

// ==========================================
// THUAT TOAN GOI Y SAN PHAM CYBERPHONE
// Ket hop:
// 1. Lich su xem theo tai khoan
// 2. Danh muc san pham dang xem
// 3. Do pho bien va diem danh gia
// ==========================================

export function recommendProducts(
  currentProduct: Product | null,
  allProducts: Product[],
  viewedCategoryIds: string[] = []
): Product[] {

  const excludeId = currentProduct?.id;

  // Chi goi y san pham dang ban va con hang
  const availableProducts = allProducts.filter(
    (product) =>
      product.id !== excludeId &&
      product.is_active !== false &&
      Number(product.stock_quantity) > 0
  );

  // Dem so lan danh muc xuat hien trong lich su
  const historyCounts = new Map<string, number>();

  for (const categoryId of viewedCategoryIds) {
    if (!categoryId) continue;

    historyCounts.set(
      categoryId,
      (historyCounts.get(categoryId) ?? 0) + 1
    );
  }

  // Tinh do pho bien cua san pham
  function popularityScore(product: Product): number {
    const sold = Math.max(
      0,
      Number(product.sold_count) || 0
    );

    const views = Math.max(
      0,
      Number(product.view_count) || 0
    );

    const rating = Math.max(
      0,
      Math.min(5, Number(product.rating_average) || 0)
    );

    return (
      Math.log1p(sold) * 1.5 +
      Math.log1p(views) * 0.8 +
      rating * 2
    );
  }

  // Tinh diem goi y
  function recommendationScore(product: Product): number {
    let score = popularityScore(product);

    // Uu tien san pham cung danh muc dang xem
    if (
      currentProduct &&
      product.category_id === currentProduct.category_id
    ) {
      score += 65;
    }

    // Ca nhan hoa dua tren lich su xem
    const historyCount =
      historyCounts.get(product.category_id) ?? 0;

    if (historyCount > 0) {
      score += 95 + Math.min(historyCount, 3) * 20;
    }

    return score;
  }

  // Sap xep theo tong diem
  return [...availableProducts]
    .sort((a, b) => {
      const difference =
        recommendationScore(b) - recommendationScore(a);

      if (difference !== 0) {
        return difference;
      }

      // Dam bao thu tu on dinh neu bang diem
      return a.id.localeCompare(b.id);
    })
    .slice(0, 6);
}
