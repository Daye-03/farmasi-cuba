"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { products } from "@/data/products";

export interface CartItem {
  productId: string;
  quantity: number;
  shade?: string;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  addItem: (productId: string, quantity?: number, shade?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    shade?: string,
  ) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "farmasi-cuba-cart";
const CHANGE_EVENT = "farmasi-cart-change";
const EMPTY_CART: CartItem[] = [];
const CartContext = createContext<CartContextValue | null>(null);

let cachedItems = EMPTY_CART;
let hasLoaded = false;

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<CartItem>;
  return (
    typeof item.productId === "string" &&
    products.some((product) => product.id === item.productId) &&
    Number.isInteger(item.quantity) &&
    (item.quantity ?? 0) > 0 &&
    (item.shade === undefined || typeof item.shade === "string")
  );
}

function getSnapshot() {
  if (typeof window === "undefined") return EMPTY_CART;
  if (hasLoaded) return cachedItems;

  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    if (savedCart) {
      const parsed: unknown = JSON.parse(savedCart);
      if (Array.isArray(parsed)) {
        cachedItems = parsed.filter(isCartItem);
      } else {
        console.error("El contenido guardado del carrito no es válido.");
      }
    }
  } catch (error) {
    console.error("No se pudo recuperar el carrito guardado.", error);
  }

  hasLoaded = true;
  return cachedItems;
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    hasLoaded = false;
    getSnapshot();
    onStoreChange();
  };
  const handleCartChange = () => onStoreChange();

  window.addEventListener("storage", handleStorageChange);
  window.addEventListener(CHANGE_EVENT, handleCartChange);

  return () => {
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener(CHANGE_EVENT, handleCartChange);
  };
}

function saveCart(items: CartItem[]) {
  cachedItems = items;
  hasLoaded = true;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("No se pudo guardar el carrito.", error);
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function updateCart(updater: (items: CartItem[]) => CartItem[]) {
  saveCart(updater(getSnapshot()));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_CART);

  const addItem = useCallback(
    (productId: string, quantity = 1, shade?: string) => {
      if (
        quantity < 1 ||
        !Number.isInteger(quantity) ||
        !products.some((product) => product.id === productId)
      ) {
        return;
      }

      updateCart((currentItems) => {
        const existingItem = currentItems.find(
          (item) => item.productId === productId && item.shade === shade,
        );

        if (existingItem) {
          return currentItems.map((item) =>
            item === existingItem
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }

        return [...currentItems, { productId, quantity, shade }];
      });
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, shade?: string) => {
      updateCart((currentItems) =>
        quantity > 0
          ? currentItems.map((item) =>
              item.productId === productId && item.shade === shade
                ? { ...item, quantity }
                : item,
            )
          : currentItems.filter(
              (item) =>
                item.productId !== productId || item.shade !== shade,
            ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => updateCart(() => []), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const value = useMemo(
    () => ({ items, itemCount, addItem, updateQuantity, clearCart }),
    [items, itemCount, addItem, updateQuantity, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }
  return context;
}
