import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Product } from '@/lib/types';

export type CartItem = {
  productId: string;
  name: string;
  imageUrl?: string | null;
  category: string;
  /** display price only - the server re-prices everything at checkout */
  price: number;
  mrp: number;
  quantity: number;
  minOrderQty: number;
};

type CartState = {
  items: CartItem[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (p, quantity) =>
        set((s) => {
          const qty = Math.max(quantity ?? p.minOrderQty ?? 1, 1);
          const existing = s.items.find((i) => i.productId === p.productId);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.productId === p.productId ? { ...i, quantity: Math.min(i.quantity + qty, p.stock || 999) } : i,
              ),
            };
          }
          return {
            items: [
              ...s.items,
              {
                productId: p.productId,
                name: p.name,
                imageUrl: p.imageUrl,
                category: p.category,
                price: p.price,
                mrp: p.mrp,
                quantity: Math.min(qty, p.stock || 999),
                minOrderQty: p.minOrderQty ?? 1,
              },
            ],
          };
        }),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.productId !== productId)
              : s.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
        })),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'aquanova-cart', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useCartCount = () => useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
