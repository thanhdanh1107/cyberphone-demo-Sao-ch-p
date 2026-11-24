-- Dữ liệu mẫu cho Cyberphone
-- Chạy sau schema.sql

insert into public.categories (id, name, slug, description, icon) values
('cat-iphone', 'iPhone', 'iphone', 'iPhone chính hãng VN/A', '📱'),
('cat-case', 'Ốp lưng', 'op-lung', 'Bảo vệ phong cách', '🛡️'),
('cat-glass', 'Cường lực', 'cuong-luc', 'Bảo vệ màn hình', '🔲'),
('cat-charger', 'Sạc & Cáp', 'sac-cap', 'Sạc nhanh chính hãng', '🔌'),
('cat-audio', 'Tai nghe', 'tai-nghe', 'AirPods, Beats', '🎧'),
('cat-watch', 'Apple Watch', 'apple-watch', 'Thiết bị đeo thông minh', '⌚'),
('cat-magsafe', 'MagSafe', 'magsafe', 'Phụ kiện không dây tiện lợi', '🧲'),
('cat-other', 'Phụ kiện khác', 'phu-kien-khac', 'Đa dạng lựa chọn', '✨')
on conflict (id) do update set name = excluded.name, slug = excluded.slug, description = excluded.description, icon = excluded.icon;

insert into public.products (id, category_id, name, slug, short_description, description, price, sale_price, stock_quantity, view_count, sold_count, rating_average, rating_count, image_url, specs, is_featured, is_active) values
('p-iphone-16-pro-256', 'cat-iphone', 'iPhone 16 Pro 256GB', 'iphone-16-pro-256gb', 'Natural Titanium | Chính hãng VN/A', 'iPhone 16 Pro 256GB với thiết kế titan, hiệu năng mạnh mẽ và camera chuyên nghiệp.', 31990000, 28990000, 12, 1250, 256, 4.9, 256, 'https://images.unsplash.com/photo-1712597784971-26efcf1f2147?auto=format&fit=crop&q=80&w=1200', '{"Chip":"A18 Pro","Màn hình":"6.3 inch","Dung lượng":"256GB","Bảo hành":"12 tháng chính hãng"}', true, true),
('p-iphone-15-128-pink', 'cat-iphone', 'iPhone 15 128GB Pink', 'iphone-15-128gb-pink', 'Hồng | Chính hãng VN/A', 'iPhone 15 128GB màu hồng, camera 48MP và hiệu năng ổn định cho nhu cầu hằng ngày.', 22990000, 20990000, 24, 980, 198, 4.8, 198, 'https://images.unsplash.com/photo-1663061217693-454ee39f84f0?auto=format&fit=crop&q=80&w=1200', '{"Chip":"A16 Bionic","Màn hình":"6.1 inch","Dung lượng":"128GB","Bảo hành":"12 tháng chính hãng"}', true, true),
('p-airpods-pro-2', 'cat-audio', 'AirPods Pro 2 USB-C', 'airpods-pro-2-usb-c', 'Chống ồn chủ động | USB-C', 'AirPods Pro 2 với chống ồn chủ động, âm thanh không gian và hộp sạc USB-C tiện lợi.', 7490000, 6490000, 36, 1400, 420, 4.9, 420, 'https://images.unsplash.com/photo-1594074586687-2bb43be26a55?auto=format&fit=crop&q=80&w=1200', '{"Kết nối":"Bluetooth","Cổng sạc":"USB-C","Chống ồn":"Có"}', true, true),
('p-case-magsafe-clear-16', 'cat-case', 'Ốp lưng MagSafe Clear Case cho iPhone 16', 'op-lung-magsafe-clear-case-iphone-16', 'Trong suốt | Tương thích MagSafe', 'Ốp lưng trong suốt hỗ trợ MagSafe, bảo vệ máy và giữ trọn vẻ đẹp thiết kế.', 1590000, 1290000, 60, 760, 96, 4.7, 96, 'https://images.unsplash.com/photo-1740591526503-54ae91793a1a?auto=format&fit=crop&q=80&w=1200', '{"Chất liệu":"Polycarbonate","Tương thích":"iPhone 16","MagSafe":"Có"}', true, true),
('p-charger-20w', 'cat-charger', 'Sạc nhanh Apple 20W USB-C', 'sac-nhanh-apple-20w-usb-c', 'Chính hãng Apple', 'Củ sạc nhanh Apple 20W USB-C, nhỏ gọn, an toàn và tương thích nhiều dòng iPhone.', 790000, 490000, 80, 1100, 312, 4.8, 312, 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', '{"Công suất":"20W","Cổng":"USB-C","Bảo hành":"12 tháng"}', true, true),
('p-glass-zagg', 'cat-glass', 'Cường lực ZAGG Invisible Shield', 'cuong-luc-zagg-invisible-shield', 'Chống trầy xước | Độ trong cao', 'Kính cường lực ZAGG bảo vệ màn hình, độ trong cao và cảm ứng mượt.', 890000, 690000, 42, 620, 74, 4.6, 74, 'https://images.unsplash.com/photo-1740591526503-54ae91793a1a?auto=format&fit=crop&q=80&w=1200', '{"Độ cứng":"9H","Phủ dầu":"Có","Bảo hành":"6 tháng"}', true, true),
('p-iphone-14-128-midnight', 'cat-iphone', 'iPhone 14 128GB Midnight', 'iphone-14-128gb-midnight', 'Midnight | Chính hãng VN/A', 'iPhone 14 128GB màu Midnight, hiệu năng ổn định, camera tốt và pin bền.', 20990000, 16990000, 18, 870, 120, 4.7, 140, 'https://images.unsplash.com/photo-1712597784971-26efcf1f2147?auto=format&fit=crop&q=80&w=1200', '{"Chip":"A15 Bionic","Màn hình":"6.1 inch","Dung lượng":"128GB","Bảo hành":"12 tháng chính hãng"}', false, true),
('p-airpods-3', 'cat-audio', 'AirPods 3', 'airpods-3', 'Âm thanh không gian', 'AirPods 3 thiết kế gọn nhẹ, âm thanh không gian và thời lượng pin tốt.', 5490000, 3990000, 30, 740, 150, 4.8, 180, 'https://images.unsplash.com/photo-1610993611332-3480fd4106b8?auto=format&fit=crop&q=80&w=1200', '{"Kết nối":"Bluetooth","Sạc":"Lightning/MagSafe","Chống nước":"IPX4"}', false, true),
('p-magsafe-15w', 'cat-magsafe', 'Sạc MagSafe 15W', 'sac-magsafe-15w', 'Sạc không dây tiện lợi', 'Đế sạc MagSafe 15W giúp sạc iPhone nhanh, gọn và đúng chuẩn Apple.', 1990000, 1490000, 26, 640, 88, 4.7, 92, 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', '{"Công suất":"15W","Kết nối":"MagSafe","Tương thích":"iPhone 12 trở lên"}', false, true),
('p-watch-s9', 'cat-watch', 'Apple Watch Series 9 GPS 41mm', 'apple-watch-series-9-gps-41mm', 'GPS 41mm | Chính hãng VN/A', 'Apple Watch Series 9 hỗ trợ theo dõi sức khỏe, luyện tập và kết nối thông minh.', 11990000, 8990000, 15, 690, 80, 4.8, 118, 'https://images.unsplash.com/photo-1612101678636-69a6daeb076e?auto=format&fit=crop&q=80&w=1200', '{"Kích thước":"41mm","Kết nối":"GPS","Chống nước":"Có"}', true, true),
('p-cable-usbc-lightning', 'cat-charger', 'Cáp USB-C to Lightning 1m', 'cap-usb-c-to-lightning-1m', 'Chính hãng Apple', 'Cáp USB-C to Lightning hỗ trợ sạc nhanh và truyền dữ liệu ổn định.', 690000, 490000, 75, 520, 210, 4.7, 198, 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', '{"Chiều dài":"1m","Cổng":"USB-C to Lightning","Bảo hành":"12 tháng"}', false, true),
('p-watch-band', 'cat-watch', 'Dây đeo Apple Watch Sport Loop', 'day-deo-apple-watch-sport-loop', 'Nhiều màu sắc cá tính', 'Dây đeo Apple Watch chất liệu nhẹ, thoáng, phù hợp sử dụng hằng ngày.', 1490000, 1290000, 50, 430, 64, 4.8, 70, 'https://images.unsplash.com/photo-1543707751-e3e5a9359e94?auto=format&fit=crop&q=80&w=1200', '{"Chất liệu":"Nylon","Tương thích":"Apple Watch 41/45mm","Màu sắc":"Nhiều màu"}', false, true)
on conflict (id) do update set
category_id = excluded.category_id,
name = excluded.name,
slug = excluded.slug,
short_description = excluded.short_description,
description = excluded.description,
price = excluded.price,
sale_price = excluded.sale_price,
stock_quantity = excluded.stock_quantity,
view_count = excluded.view_count,
sold_count = excluded.sold_count,
rating_average = excluded.rating_average,
rating_count = excluded.rating_count,
image_url = excluded.image_url,
specs = excluded.specs,
is_featured = excluded.is_featured,
is_active = excluded.is_active;
