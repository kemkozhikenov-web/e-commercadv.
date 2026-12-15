import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { products } from "./data";
export type CartItem = { id: string; quantity: number };
const KEY = "unifest-cart-v1";
export function readCart(): CartItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(value)) return [];
    const items = new Map<string, number>();
    for (const item of value) {
      if (
        item &&
        products.some((p) => p.id === item.id && p.available) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      )
        items.set(
          item.id,
          Math.min(99, (items.get(item.id) || 0) + item.quantity),
        );
    }
    return Array.from(items, ([id, quantity]) => ({ id, quantity }));
  } catch {
    return [];
  }
}
const Context = createContext<{
  items: CartItem[];
  count: number;
  add: (id: string, q?: number) => void;
  setQuantity: (id: string, q: number) => void;
  clear: () => void;
  toast: string;
}>({
  items: [],
  count: 0,
  add: () => {},
  setQuantity: () => {},
  clear: () => {},
  toast: "",
});
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(readCart);
  const [toast, setToast] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* Shopping remains usable when storage is unavailable. */
    }
  }, [items]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2800);
      return () => clearTimeout(t);
    }
  }, [toast]);
  const add = (id: string, q = 1) => {
    const p = products.find((p) => p.id === id && p.available);
    if (!p) return;
    setItems((items) => {
      const old = items.find((x) => x.id === id);
      return old
        ? items.map((x) =>
            x.id === id ? { ...x, quantity: Math.min(99, x.quantity + q) } : x,
          )
        : [...items, { id, quantity: Math.min(99, q) }];
    });
    setToast(`${p.name} added to your bag`);
  };
  return (
    <Context.Provider
      value={{
        items,
        count: items.reduce((n, x) => n + x.quantity, 0),
        add,
        setQuantity: (id, q) =>
          setItems((items) =>
            q <= 0
              ? items.filter((x) => x.id !== id)
              : items.map((x) =>
                  x.id === id ? { ...x, quantity: Math.min(99, q) } : x,
                ),
          ),
        clear: () => setItems([]),
        toast,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCart = () => useContext(Context);
