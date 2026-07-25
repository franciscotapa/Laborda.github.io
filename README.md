# La Borda Barra Fría — Catálogo Digital

Catálogo web para pedidos por WhatsApp de La Borda Barra Fría, restaurante de mariscos en Boca del Río, Veracruz. No es un e-commerce: el cliente arma su pedido en el sitio y lo envía por WhatsApp para confirmarlo directamente con el restaurante.

## Estructura del proyecto

```
/
├── index.html            Página única del catálogo
├── css/
│   └── styles.css        Estilos personalizados (Tailwind vía CDN + componentes propios)
├── js/
│   ├── config.js         ← ÚNICO archivo que necesitas editar para actualizar el sitio
│   └── app.js             Lógica de la aplicación (carrito, filtros, animaciones, etc.)
├── assets/
│   ├── logo/               Logotipos del restaurante
│   ├── images/              (reservada para imágenes propias adicionales)
│   └── icons/                (reservada para iconos propios adicionales)
├── manifest.json           Configuración de instalación como PWA
├── sw.js                   Service Worker (cache del app shell para carga rápida)
├── robots.txt
├── sitemap.xml
└── README.md
```

## Cómo editar el contenido del sitio

Toda la información editable vive en [`js/config.js`](js/config.js). No necesitas tocar HTML ni CSS para:

- Cambiar el número de WhatsApp, Instagram, dirección, teléfono o link de Google Maps.
- Actualizar el horario de atención (se usa para el indicador "Abierto / Cerrado").
- Agregar, quitar o modificar productos del menú (`PRODUCTS`), incluyendo precios, descripciones, imágenes y opciones (proteína, salsa, extras).
- Editar las tarjetas de "¿Por qué elegirnos?" y los testimonios de clientes.
- Cambiar las fotografías del local (`localPhotos`) que aparecen junto al mapa.

Después de editar `config.js`, solo recarga la página — no hace falta compilar nada.

### Agregar un producto nuevo

```js
{
  id: "coctel-camaron",          // único, sin espacios
  category: "alimentos",          // "alimentos" | "bebidas"
  name: "Cóctel de Camarón",
  weight: "500 gramos",           // opcional
  description: "Camarón fresco en salsa de la casa.",
  image: "https://images.unsplash.com/...",
  price: 150,
  options: {                      // usa null si el producto no tiene opciones
    proteina: ["Camarón"],
    salsa: ["Verde", "Roja"],
    extras: [{ name: "Piña", price: 25 }],
  },
},
```

## Tecnologías utilizadas

- **HTML5** semántico.
- **Tailwind CSS** (vía CDN con configuración de marca embebida en `index.html`). No requiere Node ni proceso de build para funcionar.
- **JavaScript Vanilla** (sin frameworks), organizado en un único módulo autoejecutable en `js/app.js`.
- **Font Awesome 6** para iconografía.
- **Google Fonts**: Fraunces (display), Baloo 2 (encabezados/botones), Nunito (texto).

### Nota sobre Tailwind en producción

Este proyecto usa el **CDN de Tailwind (Play CDN)** para que el sitio funcione de inmediato sin instalar nada, ideal para desplegar tal cual en Netlify, Vercel o GitHub Pages. Si más adelante quieres exprimir al máximo el rendimiento en Lighthouse, puedes migrar a un build compilado de Tailwind:

```bash
npm install -D tailwindcss
npx tailwindcss init
# genera css/styles.css a partir de un archivo fuente con @tailwind base/components/utilities
npx tailwindcss -i ./css/input.css -o ./css/tailwind.build.css --minify
```

y enlazar el CSS compilado en lugar del script del CDN. El diseño y las clases ya están escritos pensando en Tailwind, por lo que la migración es directa.

## Cómo desplegar

El sitio es 100% estático, así que cualquiera de estas opciones funciona sin configuración adicional:

### Netlify / Vercel
1. Sube esta carpeta a un repositorio de GitHub.
2. Conecta el repositorio en Netlify o Vercel.
3. Build command: (ninguno). Publish directory: `/` (raíz).

### GitHub Pages
1. Sube el proyecto a un repositorio.
2. Activa GitHub Pages apuntando a la rama `main` y carpeta `/root`.

Antes de publicar, actualiza `og:url`, `canonical` y las URLs de `robots.txt` / `sitemap.xml` con el dominio real del restaurante.

## Funcionalidades incluidas

- Catálogo con carrito de pedido (cantidad, proteína, salsa, extras) que genera un mensaje de WhatsApp formateado automáticamente.
- Botón flotante de WhatsApp permanente + botón "volver arriba".
- Indicador de "Abierto / Cerrado" calculado en tiempo real según `openingHours`.
- Buscador y filtro por categoría (Alimentos / Bebidas).
- Fotografías reales del local, testimonios y sección "¿Por qué elegirnos?".
- Mapa de Google Maps incrustado con enlace a navegación.
- Compartir el menú con la Web Share API (y copia de enlace como alternativa).
- Animaciones sutiles de aparición al hacer scroll, hover en tarjetas y botones.
- SEO on-page (meta tags, Open Graph, Twitter Cards, sitemap, robots.txt, alt en imágenes).
- Instalable como PWA (manifest + Service Worker con cache del app shell).
- Mobile-first y totalmente responsive (móvil, tablet, laptop, escritorio).

## Fotografías

Las fotografías de platillos provienen de Unsplash (uso libre, sin marca de agua, sin atribución obligatoria). Puedes reemplazarlas por fotografías propias del restaurante colocando los archivos en `assets/images/` y actualizando las rutas `image` en `js/config.js`.
