# Cyberphone Demo

Đồ án thực tập: **Xây dựng website thương mại điện tử tích hợp gợi ý sản phẩm**.

## 1. Công nghệ sử dụng

- Next.js + TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage, có thể bổ sung sau để lưu ảnh thật
- Deploy: Vercel

## 2. Chức năng đã dựng trong source

### Người dùng

- Trang chủ giao diện dark mode xanh neon.
- Danh sách sản phẩm.
- Tìm kiếm sản phẩm.
- Lọc theo danh mục.
- Xem chi tiết sản phẩm.
- Gợi ý sản phẩm theo danh mục, độ phổ biến và lịch sử/danh mục quan tâm.
- Giỏ hàng bằng localStorage.
- Đặt hàng giả lập, ghi vào Supabase nếu đã đăng nhập.
- Đăng nhập, đăng ký bằng Supabase Auth.
- Xem lịch sử đơn hàng.

### Quản trị viên

- Trang admin được bảo vệ bằng Supabase Auth + role admin.
- Dashboard tổng quan.
- Quản lý sản phẩm, danh mục, đơn hàng, người dùng, đánh giá ở mức danh sách.
- Phần thêm/sửa/xóa có nút giao diện, có thể mở rộng ở bước tiếp theo.

## 3. Cài đặt local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Truy cập:

```text
http://localhost:3000
```

## 4. Cấu hình Supabase

Tạo project Supabase, vào **SQL Editor**, chạy lần lượt:

```text
supabase/schema.sql
supabase/seed.sql
```

Sau đó copy thông tin vào `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-only-server
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 5. Tài khoản demo

Tạo tài khoản trong Supabase Auth hoặc đăng ký trực tiếp trên website:

```text
user@cyberphone.vn / 12345678
admin@cyberphone.vn / 12345678
```

Sau khi tạo tài khoản admin, chạy SQL sau để cấp quyền admin:

```sql
update public.profiles
set role = 'admin', full_name = 'Cyberphone Admin'
where email = 'admin@cyberphone.vn';
```

## 6. Deploy Vercel

1. Đẩy source code lên GitHub.
2. Import repository vào Vercel.
3. Cấu hình Environment Variables trên Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=https://ten-du-an.vercel.app
```

4. Vào Supabase Auth settings, cấu hình:

```text
Site URL: https://ten-du-an.vercel.app
Redirect URLs:
https://ten-du-an.vercel.app/**
http://localhost:3000/**
```

## 7. Ghi chú triển khai bảo mật

- Mật khẩu được xử lý qua Supabase Auth, không lưu trực tiếp trong bảng người dùng.
- Admin được kiểm tra qua bảng `profiles.role`.
- Database bật Row Level Security cho các bảng quan trọng.
- User chỉ xem được đơn hàng, giỏ hàng/lịch sử/dữ liệu của mình.
- Admin được quyền quản lý dữ liệu hệ thống.
- API key nhạy cảm không commit lên GitHub, dùng environment variables.

## 8. Hướng mở rộng tiếp theo

- Làm form thêm/sửa/xóa sản phẩm thật trong admin.
- Tích hợp Supabase Storage để upload ảnh sản phẩm.
- Bổ sung đánh giá sản phẩm từ người dùng.
- Bổ sung thống kê doanh thu theo tháng.
- Viết báo cáo theo mẫu của trường.


## Hình ảnh sản phẩm

Bản demo dùng ảnh thật từ Unsplash thay cho ảnh AI. Xem chi tiết trong `PHOTO_CREDITS.md`. Khi triển khai thương mại thật, nên thay bằng ảnh tự chụp hoặc ảnh do nhà phân phối cấp quyền.
