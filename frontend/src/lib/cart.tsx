import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { GaItem } from './analytics';

export type CartLine = {
  id: string;
  name: string;
  price: number;
  qty: number;
  category: string;
};

type Cart = {
  lines: CartLine[];
  count: number;
  total: number;
  add: (line: Omit<CartLine, 'qty'>) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
};

const KEY = 'chasen-order';
const MAX_QTY = 20;
const CartContext = createContext<Cart | null>(null);

function load(): CartLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // Private browsing can block storage. The order still works for this visit.
    }
  }, [lines]);

  const add = useCallback((line: Omit<CartLine, 'qty'>) => {
    setLines((prev) =>
      prev.some((l) => l.id === line.id)
        ? prev.map((l) => (l.id === line.id ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l))
        : [...prev, { ...line, qty: 1 }],
    );
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, MAX_QTY) } : l)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: Math.round(lines.reduce((sum, l) => sum + l.price * l.qty, 0) * 100) / 100,
      add,
      setQty,
      clear,
    }),
    [lines, add, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}

export const toGaItem = (l: { id: string; name: string; price: number; category: string }, quantity = 1): GaItem => ({
  item_id: l.id,
  item_name: l.name,
  item_category: l.category,
  price: l.price,
  quantity,
});
