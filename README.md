# Plantilla catálogo con pedido por WhatsApp (Astro 7.4 + Tailwind 4 + TypeScript)

El cliente elige productos, ajusta cantidades y el sitio abre WhatsApp con el pedido ya escrito (enlace wa.me, sin API).

## Cliente nuevo

1. Copia la carpeta. Edita `src/config/catalog.ts` y reemplaza las fotos de `src/assets/` (cuadradas, 800 px).
2. Colores: `src/styles/global.css`. 3. `npm install`, `npm run dev`, `npm run build`.
3. Sube el contenido de `dist/` a `public_html` en Hostinger.

## Estructura

- `lib/cart.ts`: lógica pura del carrito (sin DOM), fácil de probar.
- `scripts/catalog.ts`: conecta la lógica con la página (TypeScript, sin librerías).
- El carrito se guarda en el teléfono; si no hay almacenamiento, sigue funcionando.
