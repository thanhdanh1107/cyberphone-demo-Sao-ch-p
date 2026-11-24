'use client';

import { useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

type Props = {
  productId: string;
  userId: string;
};

const THIRTY_MINUTES = 30 * 60 * 1000;

/**
 * Ghi luot xem sau khi trang san pham duoc mo tren trinh duyet.
 * Khong ghi trong Server Component de tranh ghi trong prefetch/SSR.
 * Moi tai khoan/san pham duoc ghi toi da 1 lan / 30 phut / tab.
 */
export function ViewHistoryTracker({ productId, userId }: Props) {
  useEffect(() => {
    const key = `cyberphone:view-history:${userId}:${productId}`;

    try {
      const lastTime = Number(sessionStorage.getItem(key) ?? '0');
      if (Date.now() - lastTime < THIRTY_MINUTES) return;

      // Danh dau truoc khi goi mang de tranh ghi trung khi React chay effect 2 lan.
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // Neu trinh duyet chan sessionStorage, van co the ghi lich su.
    }

    const supabase = createSupabaseBrowserClient();
    void supabase
      .from('view_history')
      .insert({ user_id: userId, product_id: productId })
      .then(({ error }) => {
        if (!error) return;

        console.error('Khong ghi duoc lich su xem:', error.message);
        // Cho phep thu lai o lan vao trang tiep theo khi insert that bai.
        try {
          sessionStorage.removeItem(key);
        } catch {
          // Khong co quyen truy cap sessionStorage.
        }
      });
  }, [productId, userId]);

  return null;
}
