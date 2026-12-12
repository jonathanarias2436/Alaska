import { defineConfig } from 'astro/config';

// Configuración de Alaska: sitio estático de estudio personal.
// El contenido vive en Markdown (src/content/entradas) y cada entrada
// pertenece a un área de conocimiento y a una categoría.
export default defineConfig({
  site: 'https://alaska.local',
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
