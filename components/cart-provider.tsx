"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartLine } from "@/lib/types";

type CartContextValue = {
  items: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (code: number, quantity: number) => void;
  remove: (code: number) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "loqta-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartLine[]);
    } catch {
      // ignore broken storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback(
    (line: Omit<CartLine, "quantity">, quantity = 1) => {
      setItems((current) => {
        const existing = current.find((item) => item.code === line.code);
        if (existing) {
          return current.map((item) =>
            item.code === line.code
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }
        return [...current, { ...line, quantity }];
      });
    },
    [],
  );

  const setQuantity = useCallback((code: number, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.code !== code)
        : current.map((item) =>
            item.code === code ? { ...item, quantity } : item,
          ),
    );
  }, []);

  const remove = useCallback((code: number) => {
    setItems((current) => current.filter((item) => item.code !== code));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    return { items, count, subtotal, add, setQuantity, remove, clear, ready };
  }, [items, add, setQuantity, remove, clear, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
