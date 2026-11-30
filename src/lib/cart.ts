import { formatPrice } from "./format";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}
export type Cart = Record<string, CartItem>;

export const MAX_QTY = 999;
const STORAGE_KEY = "pedido-v2";

/** Convierte lo que escriba el usuario en un entero entre 0 y MAX_QTY. */
export function clampQty(value: string | number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), MAX_QTY) : 0;
}

/** Fija la cantidad de un producto. Con 0 lo quita del pedido. */
export function setQty(cart: Cart, product: Omit<CartItem, "qty">, qty: number): Cart {
  const next: Cart = { ...cart };
  const safe = clampQty(qty);
  if (safe === 0) delete next[product.id];
  else next[product.id] = { ...product, qty: safe };
  return next;
}

export function countItems(cart: Cart): number {
  return Object.values(cart).reduce((n, i) => n + i.qty, 0);
}

export function cartTotal(cart: Cart): number {
  return Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function buildOrderMessage(cart: Cart, currency: string, intro: string): string {
  const lines = Object.values(cart).map(
    (i) => `• ${i.qty} x ${i.name} = ${formatPrice(i.price * i.qty, currency)}`,
  );
  return [intro, "", ...lines, "", `Total: ${formatPrice(cartTotal(cart), currency)}`].join("\n");
}

export function loadCart(): Cart {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Cart) : {};
  } catch {
    return {};
  }
}

export function saveCart(cart: Cart): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* sin almacenamiento: el pedido sigue funcionando */
  }
}
