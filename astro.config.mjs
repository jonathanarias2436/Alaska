import { defineConfig } from 'astro/config';

// Configuración de Alaska: sitio estático de estudio personal.
// El contenido vive en Markdown (src/content/entradas) y cada entrada
// pertenece a un área de conocimiento y a una categoría.
export default defineConfig({
  // GitHub Pages (página de proyecto): se publica en
  // https://jonathanarias2436.github.io/Alaska/
  site: 'https://jonathanarias2436.github.io',
  base: '/Alaska/',
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
