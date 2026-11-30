import type { CatalogConfig, Product } from "../types/catalog";
import p1 from "../assets/p1.jpg";
import p2 from "../assets/p2.jpg";
import p3 from "../assets/p3.jpg";
import p4 from "../assets/p4.jpg";

/** Único archivo que se edita para cada cliente. */
const base: Product[] = [
  { id: "torta-choc", name: "Torta de chocolate", description: "Para 12 personas.", price: 9000, image: p1, category: "Tortas" },
  { id: "torta-vainilla", name: "Torta de vainilla", description: "Con relleno de guayaba.", price: 8500, image: p2, category: "Tortas" },
  { id: "bocaditos", name: "Bocaditos de coco", description: "Docena.", price: 1800, image: p3, category: "Dulces" },
  { id: "flan", name: "Flan casero", description: "Unidad grande.", price: 1500, image: p4, category: "Dulces" },
];

// DEMO: repite los 4 productos para probar el scroll infinito. Bórralo en un cliente real.
const demo: Product[] = Array.from({ length: 56 }, (_, i) => {
  const b = base[i % base.length] as Product;
  return { ...b, id: `${b.id}-${i}`, name: `${b.name} ${i + 1}` };
});

export const catalog = {
  lang: "es",
  name: "Dulces Aurora",
  tagline: "Tortas y dulces por encargo. Entrega en La Habana.",
  description: "Catálogo de tortas y dulces. Haz tu pedido por WhatsApp.",
  whatsapp: "5351234567",
  currency: "CUP",
  orderIntro: "Hola, quiero hacer este pedido:",
  hours: "Pedidos con 48 horas de antelación",
  categories: ["Tortas", "Dulces"],
  products: [...base, ...demo],
  credit: { text: "Página hecha por Vitrina Digital", url: "https://wa.me/5350000000" },
} satisfies CatalogConfig;
