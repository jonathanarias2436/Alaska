import { getCollection, type CollectionEntry } from 'astro:content';
import { areas, getArea, getCategoria, type Area, type Categoria } from '../data/taxonomia';

export type Entrada = CollectionEntry<'entradas'>;

/** Devuelve todas las entradas ordenadas: primero por `orden` ascendente y, a igual orden, por fecha (más reciente primero). */
export async function getEntradas(): Promise<Entrada[]> {
  const entradas = await getCollection('entradas');
  return entradas.sort((a, b) => {
    if (a.data.orden !== b.data.orden) return a.data.orden - b.data.orden;
    return b.data.fecha.getTime() - a.data.fecha.getTime();
  });
}

export function entradasDeArea(entradas: Entrada[], areaId: string): Entrada[] {
  return entradas.filter((entrada) => entrada.data.area === areaId);
}

export function entradasDeCategoria(entradas: Entrada[], areaId: string, categoriaId: string): Entrada[] {
  return entradas.filter((entrada) => entrada.data.area === areaId && entrada.data.categoria === categoriaId);
}

export interface CategoriaConEntradas {
  categoria: Categoria;
  entradas: Entrada[];
}

/** Categorías de un área que ya tienen al menos una entrada publicada. */
export function categoriasConEntradas(entradas: Entrada[], areaId: string): CategoriaConEntradas[] {
  const area = getArea(areaId);
  if (!area) return [];
  return area.categorias
    .map((categoria) => ({
      categoria,
      entradas: entradasDeCategoria(entradas, areaId, categoria.id),
    }))
    .filter((grupo) => grupo.entradas.length > 0);
}

// Prefijo de despliegue (base). En GitHub Pages como página de proyecto el sitio
// se sirve bajo un subpath (/Alaska/), así que todas las URLs internas lo incluyen.
const BASE = import.meta.env.BASE_URL;

export function urlDeEntrada(entrada: Entrada): string {
  return `${BASE}areas/${entrada.data.area}/${entrada.data.categoria}/${entrada.id}/`;
}

export function urlDeArea(areaId: string): string {
  return `${BASE}areas/${areaId}/`;
}

export function urlDeCategoria(areaId: string, categoriaId: string): string {
  return `${BASE}areas/${areaId}/${categoriaId}/`;
}

const formateador = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatearFecha(fecha: Date): string {
  return formateador.format(fecha);
}

/** Estimación simple del tiempo de lectura a partir del cuerpo Markdown. */
export function minutosDeLectura(cuerpo: string): number {
  const palabras = cuerpo.trim().split(/\s+/).length;
  return Math.max(1, Math.round(palabras / 200));
}

export function metadatosDe(entrada: Entrada): { area: Area; categoria: Categoria } {
  const area = getArea(entrada.data.area) as Area;
  const categoria = getCategoria(entrada.data.area, entrada.data.categoria) as Categoria;
  return { area, categoria };
}

export { areas, getArea, getCategoria };
