import { defineConfig } from 'astro/config';

// Convierte los bloques ```mermaid de Markdown en HTML (<pre class="mermaid">)
// para que Mermaid los renderice en el navegador. Se hace en esta fase (remark)
// para que Shiki no intente resaltarlos como código.
function remarkMermaid() {
  const escapar = (texto) =>
    texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const recorrer = (nodo) => {
    if (!nodo.children) return;
    for (let i = 0; i < nodo.children.length; i++) {
      const hijo = nodo.children[i];
      if (hijo.type === 'code' && hijo.lang === 'mermaid') {
        nodo.children[i] = {
          type: 'html',
          value: `<pre class="mermaid">${escapar(hijo.value)}</pre>`,
        };
      } else {
        recorrer(hijo);
      }
    }
  };

  return (arbol) => recorrer(arbol);
}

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
    remarkPlugins: [remarkMermaid],
  },
});
