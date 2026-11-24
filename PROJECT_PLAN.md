# Kế hoạch triển khai Cyberphone

## Phạm vi MVP

Website thương mại điện tử bán iPhone và phụ kiện iPhone, tích hợp gợi ý sản phẩm.

## Các màn hình chính

1. Trang chủ
2. Danh sách sản phẩm
3. Chi tiết sản phẩm
4. Giỏ hàng
5. Thanh toán giả lập
6. Đăng nhập
7. Đăng ký
8. Lịch sử đơn hàng
9. Admin Dashboard
10. Admin sản phẩm
11. Admin danh mục
12. Admin đơn hàng
13. Admin người dùng
14. Admin đánh giá

## Luồng nghiệp vụ chính

### Luồng mua hàng

1. Người dùng xem trang chủ.
2. Tìm kiếm/lọc sản phẩm.
3. Xem chi tiết sản phẩm.
4. Thêm vào giỏ hàng.
5. Đăng nhập.
6. Nhập thông tin nhận hàng.
7. Chọn phương thức thanh toán giả lập.
8. Tạo đơn hàng.
9. Xem lịch sử đơn hàng.

### Luồng quản trị

1. Admin đăng nhập.
2. Admin vào dashboard.
3. Admin xem danh sách sản phẩm, danh mục, đơn hàng, người dùng, đánh giá.
4. Admin cập nhật trạng thái đơn hàng ở bước mở rộng.

## Thuật toán gợi ý sản phẩm

Hệ thống sử dụng gợi ý lai ở mức đơn giản:

1. Gợi ý theo danh mục của sản phẩm đang xem.
2. Gợi ý theo sản phẩm có lượt xem/lượt bán/đánh giá cao.
3. Gợi ý theo danh mục người dùng đã quan tâm.

Công thức điểm phổ biến tham khảo:

```text
score = sold_count * 3 + view_count + rating_average * 100
```

## Database

Các bảng chính:

- profiles
- categories
- products
- orders
- order_items
- reviews
- view_history

## Bảo mật

- Supabase Auth.
- Role user/admin.
- Row Level Security.
- Protected admin routes.
- Validate form.
- Không lưu mật khẩu thô.

## Cập nhật hình ảnh sản phẩm
- Đã thêm bộ ảnh minh họa sản phẩm dạng local assets tại `public/images/products`.
- `ProductVisual` ưu tiên hiển thị `product.image_url`; nếu sản phẩm chưa có ảnh thì tự fallback sang icon theo danh mục.
- Dữ liệu mẫu trong `src/lib/mock-data.ts` và `supabase/seed.sql` đã được cập nhật đường dẫn ảnh.
