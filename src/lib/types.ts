export type UserRole = 'user' | 'admin';

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  created_at?: string;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  sale_price?: number | null;
  stock_quantity: number;
  view_count: number;
  sold_count: number;
  rating_average: number;
  rating_count: number;
  image_url?: string | null;
  specs?: Record<string, string> | null;
  is_featured?: boolean;
  is_active?: boolean;
  category?: Category | null;
  created_at?: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'completed' | 'cancelled';

export type Order = {
  id: string;
  user_id: string;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  payment_method: string;
  total_amount: number;
  created_at: string;
};

export type Review = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  content: string;
  created_at: string;
};
