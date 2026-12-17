import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://adaptaweb.cl',
  // El CSS va dentro del HTML: la transición entre páginas necesita leer su
  // regla antes del primer pintado, y una hoja enlazada llega tarde.
  build: { inlineStylesheets: 'always' },
  integrations: [
    react(),
    sitemap({
      // enemies y rpg son paginas de descarga ocultas: ya responden
      // noindex y no se enlazan desde ningun lado.
      filter: (pagina) => !/\/(enemies|rpg)\/?$/.test(pagina),
      // El canonical de BaseLayout no lleva barra final; si el sitemap la
      // pusiera, cada pagina se anunciaria con dos direcciones distintas.
      serialize: (entrada) => {
        const url = new URL(entrada.url);
        if (url.pathname !== '/' && url.pathname.endsWith('/')) {
          url.pathname = url.pathname.slice(0, -1);
        }
        return { ...entrada, url: url.href };
      },
    }),
  ],
  // Proyectos que cambiaron de slug al tomar la data del portafolio personal.
  redirects: {
    '/portafolio/banco-de-tareas': '/portafolio/bank-craft',
    '/portafolio/riego-automatico': '/portafolio/smart-riego',
  },
  adapter: vercel(),
  output: 'server',
});