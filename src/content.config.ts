import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { areasIds, categoriasIds } from './data/taxonomia';

// Cada entrada del blog es un archivo Markdown dentro de src/content/entradas.
// El frontmatter valida el área y la categoría contra la taxonomía definida
// en src/data/taxonomia.ts, de modo que nunca queden entradas "sueltas".
const entradas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/entradas' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
    area: z.enum(areasIds as [string, ...string[]]),
    categoria: z.enum(categoriasIds as [string, ...string[]]),
    fecha: z.coerce.date(),
    orden: z.number().default(0),
    nivel: z.enum(['principiante', 'intermedio', 'avanzado']).default('principiante'),
    etiquetas: z.array(z.string()).default([]),
    destacada: z.boolean().default(false),
  }),
});

export const collections = { entradas };
