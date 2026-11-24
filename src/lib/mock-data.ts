import type { Category, Product } from './types';

export const categories: Category[] = [
  { id: 'cat-iphone', name: 'iPhone', slug: 'iphone', icon: '📱', description: 'iPhone chính hãng VN/A' },
  { id: 'cat-case', name: 'Ốp lưng', slug: 'op-lung', icon: '🛡️', description: 'Bảo vệ phong cách' },
  { id: 'cat-glass', name: 'Cường lực', slug: 'cuong-luc', icon: '🔲', description: 'Bảo vệ màn hình' },
  { id: 'cat-charger', name: 'Sạc & Cáp', slug: 'sac-cap', icon: '🔌', description: 'Sạc nhanh chính hãng' },
  { id: 'cat-audio', name: 'Tai nghe', slug: 'tai-nghe', icon: '🎧', description: 'AirPods, Beats' },
  { id: 'cat-watch', name: 'Apple Watch', slug: 'apple-watch', icon: '⌚', description: 'Thiết bị đeo thông minh' },
  { id: 'cat-magsafe', name: 'MagSafe', slug: 'magsafe', icon: '🧲', description: 'Phụ kiện không dây tiện lợi' },
  { id: 'cat-other', name: 'Phụ kiện khác', slug: 'phu-kien-khac', icon: '✨', description: 'Đa dạng lựa chọn' },
];

const specs = (chip = 'A18 Pro', screen = '6.3 inch', storage = '128GB') => ({
  Chip: chip,
  'Màn hình': screen,
  'Dung lượng': storage,
  'Bảo hành': '12 tháng chính hãng',
});

export const products: Product[] = [
  {
    id: 'p-iphone-16-pro-256', category_id: 'cat-iphone', name: 'iPhone 16 Pro 256GB', slug: 'iphone-16-pro-256gb',
    short_description: 'Natural Titanium | Chính hãng VN/A',
    description: 'iPhone 16 Pro 256GB với thiết kế titan, hiệu năng mạnh mẽ và camera chuyên nghiệp.',
    price: 31990000, sale_price: 28990000, stock_quantity: 12, view_count: 1250, sold_count: 256, rating_average: 4.9, rating_count: 256, image_url: 'https://images.unsplash.com/photo-1712597784971-26efcf1f2147?auto=format&fit=crop&q=80&w=1200', specs: specs('A18 Pro', '6.3 inch', '256GB'), is_featured: true, is_active: true,
  },
  {
    id: 'p-iphone-15-128-pink', category_id: 'cat-iphone', name: 'iPhone 15 128GB Pink', slug: 'iphone-15-128gb-pink',
    short_description: 'Hồng | Chính hãng VN/A',
    description: 'iPhone 15 128GB màu hồng, camera 48MP và hiệu năng ổn định cho nhu cầu hằng ngày.',
    price: 22990000, sale_price: 20990000, stock_quantity: 24, view_count: 980, sold_count: 198, rating_average: 4.8, rating_count: 198, image_url: 'https://images.unsplash.com/photo-1663061217693-454ee39f84f0?auto=format&fit=crop&q=80&w=1200', specs: specs('A16 Bionic', '6.1 inch', '128GB'), is_featured: true, is_active: true,
  },
  {
    id: 'p-airpods-pro-2', category_id: 'cat-audio', name: 'AirPods Pro 2 USB-C', slug: 'airpods-pro-2-usb-c',
    short_description: 'Chống ồn chủ động | USB-C',
    description: 'AirPods Pro 2 với chống ồn chủ động, âm thanh không gian và hộp sạc USB-C tiện lợi.',
    price: 7490000, sale_price: 6490000, stock_quantity: 36, view_count: 1400, sold_count: 420, rating_average: 4.9, rating_count: 420, image_url: 'https://images.unsplash.com/photo-1594074586687-2bb43be26a55?auto=format&fit=crop&q=80&w=1200', specs: { 'Kết nối': 'Bluetooth', 'Cổng sạc': 'USB-C', 'Chống ồn': 'Có' }, is_featured: true, is_active: true,
  },
  {
    id: 'p-case-magsafe-clear-16', category_id: 'cat-case', name: 'Ốp lưng MagSafe Clear Case cho iPhone 16', slug: 'op-lung-magsafe-clear-case-iphone-16',
    short_description: 'Trong suốt | Tương thích MagSafe',
    description: 'Ốp lưng trong suốt hỗ trợ MagSafe, bảo vệ máy và giữ trọn vẻ đẹp thiết kế.',
    price: 1590000, sale_price: 1290000, stock_quantity: 60, view_count: 760, sold_count: 96, rating_average: 4.7, rating_count: 96, image_url: 'https://images.unsplash.com/photo-1740591526503-54ae91793a1a?auto=format&fit=crop&q=80&w=1200', specs: { 'Chất liệu': 'Polycarbonate', 'Tương thích': 'iPhone 16', 'MagSafe': 'Có' }, is_featured: true, is_active: true,
  },
  {
    id: 'p-charger-20w', category_id: 'cat-charger', name: 'Sạc nhanh Apple 20W USB-C', slug: 'sac-nhanh-apple-20w-usb-c',
    short_description: 'Chính hãng Apple',
    description: 'Củ sạc nhanh Apple 20W USB-C, nhỏ gọn, an toàn và tương thích nhiều dòng iPhone.',
    price: 790000, sale_price: 490000, stock_quantity: 80, view_count: 1100, sold_count: 312, rating_average: 4.8, rating_count: 312, image_url: 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', specs: { 'Công suất': '20W', 'Cổng': 'USB-C', 'Bảo hành': '12 tháng' }, is_featured: true, is_active: true,
  },
  {
    id: 'p-glass-zagg', category_id: 'cat-glass', name: 'Cường lực ZAGG Invisible Shield', slug: 'cuong-luc-zagg-invisible-shield',
    short_description: 'Chống trầy xước | Độ trong cao',
    description: 'Kính cường lực ZAGG bảo vệ màn hình, độ trong cao và cảm ứng mượt.',
    price: 890000, sale_price: 690000, stock_quantity: 42, view_count: 620, sold_count: 74, rating_average: 4.6, rating_count: 74, image_url: 'https://images.unsplash.com/photo-1740591526503-54ae91793a1a?auto=format&fit=crop&q=80&w=1200', specs: { 'Độ cứng': '9H', 'Phủ dầu': 'Có', 'Bảo hành': '6 tháng' }, is_featured: true, is_active: true,
  },
  {
    id: 'p-iphone-14-128-midnight', category_id: 'cat-iphone', name: 'iPhone 14 128GB Midnight', slug: 'iphone-14-128gb-midnight',
    short_description: 'Midnight | Chính hãng VN/A',
    description: 'iPhone 14 128GB màu Midnight, hiệu năng ổn định, camera tốt và pin bền.',
    price: 20990000, sale_price: 16990000, stock_quantity: 18, view_count: 870, sold_count: 120, rating_average: 4.7, rating_count: 140, image_url: 'https://images.unsplash.com/photo-1712597784971-26efcf1f2147?auto=format&fit=crop&q=80&w=1200', specs: specs('A15 Bionic', '6.1 inch', '128GB'), is_featured: false, is_active: true,
  },
  {
    id: 'p-airpods-3', category_id: 'cat-audio', name: 'AirPods 3', slug: 'airpods-3',
    short_description: 'Âm thanh không gian',
    description: 'AirPods 3 thiết kế gọn nhẹ, âm thanh không gian và thời lượng pin tốt.',
    price: 5490000, sale_price: 3990000, stock_quantity: 30, view_count: 740, sold_count: 150, rating_average: 4.8, rating_count: 180, image_url: 'https://images.unsplash.com/photo-1610993611332-3480fd4106b8?auto=format&fit=crop&q=80&w=1200', specs: { 'Kết nối': 'Bluetooth', 'Sạc': 'Lightning/MagSafe', 'Chống nước': 'IPX4' }, is_featured: false, is_active: true,
  },
  {
    id: 'p-magsafe-15w', category_id: 'cat-magsafe', name: 'Sạc MagSafe 15W', slug: 'sac-magsafe-15w',
    short_description: 'Sạc không dây tiện lợi',
    description: 'Đế sạc MagSafe 15W giúp sạc iPhone nhanh, gọn và đúng chuẩn Apple.',
    price: 1990000, sale_price: 1490000, stock_quantity: 26, view_count: 640, sold_count: 88, rating_average: 4.7, rating_count: 92, image_url: 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', specs: { 'Công suất': '15W', 'Kết nối': 'MagSafe', 'Tương thích': 'iPhone 12 trở lên' }, is_featured: false, is_active: true,
  },
  {
    id: 'p-watch-s9', category_id: 'cat-watch', name: 'Apple Watch Series 9 GPS 41mm', slug: 'apple-watch-series-9-gps-41mm',
    short_description: 'GPS 41mm | Chính hãng VN/A',
    description: 'Apple Watch Series 9 hỗ trợ theo dõi sức khỏe, luyện tập và kết nối thông minh.',
    price: 11990000, sale_price: 8990000, stock_quantity: 15, view_count: 690, sold_count: 80, rating_average: 4.8, rating_count: 118, image_url: 'https://images.unsplash.com/photo-1612101678636-69a6daeb076e?auto=format&fit=crop&q=80&w=1200', specs: { 'Kích thước': '41mm', 'Kết nối': 'GPS', 'Chống nước': 'Có' }, is_featured: true, is_active: true,
  },
  {
    id: 'p-cable-usbc-lightning', category_id: 'cat-charger', name: 'Cáp USB-C to Lightning 1m', slug: 'cap-usb-c-to-lightning-1m',
    short_description: 'Chính hãng Apple',
    description: 'Cáp USB-C to Lightning hỗ trợ sạc nhanh và truyền dữ liệu ổn định.',
    price: 690000, sale_price: 490000, stock_quantity: 75, view_count: 520, sold_count: 210, rating_average: 4.7, rating_count: 198, image_url: 'https://images.unsplash.com/photo-1656622140518-e8b35b37afe7?auto=format&fit=crop&q=80&w=1200', specs: { 'Chiều dài': '1m', 'Cổng': 'USB-C to Lightning', 'Bảo hành': '12 tháng' }, is_featured: false, is_active: true,
  },
  {
    id: 'p-watch-band', category_id: 'cat-watch', name: 'Dây đeo Apple Watch Sport Loop', slug: 'day-deo-apple-watch-sport-loop',
    short_description: 'Nhiều màu sắc cá tính',
    description: 'Dây đeo Apple Watch chất liệu nhẹ, thoáng, phù hợp sử dụng hằng ngày.',
    price: 1490000, sale_price: 1290000, stock_quantity: 50, view_count: 430, sold_count: 64, rating_average: 4.8, rating_count: 70, image_url: 'https://images.unsplash.com/photo-1543707751-e3e5a9359e94?auto=format&fit=crop&q=80&w=1200', specs: { 'Chất liệu': 'Nylon', 'Tương thích': 'Apple Watch 41/45mm', 'Màu sắc': 'Nhiều màu' }, is_featured: false, is_active: true,
  },
];

export function getCategory(product: Product) {
  return categories.find((item) => item.id === product.category_id) ?? null;
}

export function withCategory(product: Product): Product {
  return { ...product, category: getCategory(product) };
}
