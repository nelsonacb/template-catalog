import type { ImageMetadata } from "astro";

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image: ImageMetadata;
  category: string;
}

export interface CatalogConfig {
  lang: string;
  name: string;
  tagline: string;
  description: string;
  whatsapp: string;
  currency: string;
  orderIntro: string;
  hours: string;
  categories: string[];
  products: Product[];
  credit: { text: string; url: string };
}
