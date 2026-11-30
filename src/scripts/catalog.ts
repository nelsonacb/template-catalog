import {
  clampQty, setQty, countItems, cartTotal, buildOrderMessage, loadCart, saveCart,
  type Cart, type CartItem,
} from "../lib/cart";
import { formatPrice } from "../lib/format";
import { whatsappUrl } from "../lib/whatsapp";

interface ProductData {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  img: { src: string; w: number; h: number };
}
interface Config {
  whatsapp: string;
  currency: string;
  intro: string;
  pageSize: number;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Falta el elemento #${id}`);
  return node as T;
}
const readJson = <T>(id: string): T => JSON.parse(el(id).textContent ?? "null") as T;
const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const normalize = (s: string): string =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const config = readJson<Config>("catalog-config");
const products = readJson<ProductData[]>("catalog-products");
const byId = new Map(products.map((p) => [p.id, p]));
const haystack = new Map(products.map((p) => [p.id, normalize(`${p.name} ${p.description}`)]));

const list = el<HTMLUListElement>("product-list");
const sentinel = el("product-sentinel");
const empty = el("product-empty");

let cart: Cart = loadCart();
let filtered: ProductData[] = products;
let shown = 0;
let category = "";
let query = "";

const qtyBtn = "h-10 w-10 shrink-0 rounded-md border border-ink/25 text-lg font-semibold active:bg-ink/10";

function productRow(p: ProductData): HTMLLIElement {
  const qty = cart[p.id]?.qty ?? 0;
  const li = document.createElement("li");
  li.dataset.id = p.id;
  li.className = "flex items-center gap-3 rounded-md px-2 py-3";
  li.classList.toggle("bg-brand/10", qty > 0);
  li.innerHTML = `
    <img src="${esc(p.img.src)}" width="${p.img.w}" height="${p.img.h}" alt="" loading="lazy" decoding="async" class="h-[72px] w-[72px] shrink-0 rounded-md bg-ink/10 object-cover">
    <div class="min-w-0 flex-1">
      <p class="font-semibold leading-snug">${esc(p.name)}</p>
      ${p.description ? `<p class="text-sm text-muted">${esc(p.description)}</p>` : ""}
      <p class="mt-0.5 text-sm font-semibold tabular-nums">${formatPrice(p.price, config.currency)}</p>
    </div>
    <div class="flex items-center gap-1">
      <button type="button" data-step="-1" data-id="${esc(p.id)}" aria-label="Quitar uno de ${esc(p.name)}" class="${qtyBtn}">−</button>
      <input type="number" data-qty data-id="${esc(p.id)}" inputmode="numeric" min="0" max="999" step="1" value="${qty}" aria-label="Cantidad de ${esc(p.name)}" class="h-10 w-14 rounded-md border border-ink/25 bg-white text-center tabular-nums">
      <button type="button" data-step="1" data-id="${esc(p.id)}" aria-label="Agregar uno de ${esc(p.name)}" class="${qtyBtn}">+</button>
    </div>`;
  return li;
}

const io = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) renderMore();
  },
  { rootMargin: "600px" },
);

function renderMore(): void {
  const next = filtered.slice(shown, shown + config.pageSize);
  list.append(...next.map(productRow));
  shown += next.length;
  sentinel.hidden = shown >= filtered.length;
  io.unobserve(sentinel); // re-evaluar si aún queda espacio vacío en pantalla
  io.observe(sentinel);
}

function resetList(): void {
  const q = normalize(query.trim());
  filtered = products.filter(
    (p) => (!category || p.category === category) && (haystack.get(p.id) ?? "").includes(q),
  );
  list.replaceChildren();
  shown = 0;
  empty.hidden = filtered.length > 0;
  renderMore();
}

function orderRow(i: CartItem): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "flex items-center justify-between gap-3 py-2 text-sm";
  li.innerHTML = `
    <span class="min-w-0"><b class="tabular-nums">${i.qty} ×</b> ${esc(i.name)}</span>
    <span class="flex shrink-0 items-center gap-2">
      <span class="tabular-nums">${formatPrice(i.price * i.qty, config.currency)}</span>
      <button type="button" data-remove="${esc(i.id)}" aria-label="Quitar ${esc(i.name)} del pedido" class="h-8 w-8 rounded-md border border-ink/25">×</button>
    </span>`;
  return li;
}

function renderOrder(): void {
  const units = countItems(cart);
  const totalText = formatPrice(cartTotal(cart), config.currency);
  const rows = Object.values(cart);
  for (const id of ["order-list", "sheet-list"]) el(id).replaceChildren(...rows.map(orderRow));
  for (const id of ["order-total", "sheet-total", "bar-total"]) el(id).textContent = totalText;
  el("bar-count").textContent = String(units);
  el("bar").hidden = units === 0;
  el("panel-empty").hidden = units > 0;
  const href = whatsappUrl(config.whatsapp, buildOrderMessage(cart, config.currency, config.intro));
  document.querySelectorAll<HTMLAnchorElement>("[data-send]").forEach((a) => {
    a.href = href;
    a.setAttribute("aria-disabled", String(units === 0));
    a.classList.toggle("opacity-50", units === 0);
  });
  saveCart(cart);
  if (units === 0 && el<HTMLDialogElement>("sheet").open) el<HTMLDialogElement>("sheet").close();
}

function updateQty(id: string, qty: number): void {
  const p = byId.get(id);
  if (!p) return;
  cart = setQty(cart, { id: p.id, name: p.name, price: p.price }, qty);
  const row = list.querySelector<HTMLLIElement>(`li[data-id="${CSS.escape(id)}"]`);
  row?.classList.toggle("bg-brand/10", (cart[id]?.qty ?? 0) > 0);
  renderOrder();
}

function syncInput(id: string): void {
  const input = list.querySelector<HTMLInputElement>(`input[data-qty][data-id="${CSS.escape(id)}"]`);
  if (input) input.value = String(cart[id]?.qty ?? 0);
}

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const step = target.closest<HTMLElement>("[data-step]");
  if (step) {
    const id = step.dataset.id ?? "";
    updateQty(id, (cart[id]?.qty ?? 0) + Number(step.dataset.step));
    return syncInput(id);
  }
  const remove = target.closest<HTMLElement>("[data-remove]");
  if (remove) {
    const id = remove.dataset.remove ?? "";
    updateQty(id, 0);
    return syncInput(id);
  }
  const filter = target.closest<HTMLElement>("[data-filter]");
  if (filter) {
    category = filter.dataset.filter ?? "";
    document.querySelectorAll<HTMLElement>("[data-filter]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === filter)),
    );
    return resetList();
  }
  const send = target.closest<HTMLAnchorElement>("[data-send]");
  if (send && countItems(cart) === 0) event.preventDefault();
});

list.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.dataset.qty === undefined) return;
  const qty = clampQty(input.value);
  updateQty(input.dataset.id ?? "", qty);
  if (input.value !== "" && input.value !== String(qty)) input.value = String(qty);
});
list.addEventListener("change", (event) => {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.dataset.qty !== undefined) syncInput(input.dataset.id ?? "");
});
list.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLInputElement && ["-", "+", "e", "E", ".", ","].includes(event.key)) {
    event.preventDefault();
  }
});

el<HTMLInputElement>("search").addEventListener("input", (event) => {
  query = (event.target as HTMLInputElement).value;
  resetList();
});
el("sheet-open").addEventListener("click", () => el<HTMLDialogElement>("sheet").showModal());
el("sheet-close").addEventListener("click", () => el<HTMLDialogElement>("sheet").close());

resetList();
renderOrder();
