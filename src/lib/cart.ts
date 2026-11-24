'use client';

import type { CartItem, Product } from './types';

const CART_KEY = 'cyberphone_cart';

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart:update'));
}

export function addToCart(product: Product, quantity = 1) {
  const items = getCart();
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ product, quantity });
  }
  saveCart(items);
}

export function updateCartItem(productId: string, quantity: number) {
  const items = getCart()
    .map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    .filter((item) => item.quantity > 0);
  saveCart(items);
}

export function clearCart() {
  saveCart([]);
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + (item.product.sale_price ?? item.product.price) * item.quantity, 0);
}
