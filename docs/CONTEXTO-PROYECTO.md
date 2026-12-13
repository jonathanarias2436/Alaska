# Contexto del proyecto Alaska

> **Para quien lea este documento (incluida otra IA):** este archivo es la **fuente de verdad del contexto** del proyecto Alaska. Antes de crear una entrada nueva o de cambiar cualquier cosa de la estructura, leé este documento completo.
>
> **Reglas de comportamiento obligatorias:**
> 1. **No asumas decisiones.** Si algo no está especificado aquí o te genera dudas, **preguntale al usuario** antes de implementar. No inventes taxonomías, estilos ni convenciones nuevas por cuenta propia.
> 2. **Mantené este documento actualizado.** Cada vez que el usuario y vos tomen una **decisión técnica** (nueva ruta, nuevo componente, cambio de esquema, nueva convención, cambio de estilo, etc.), agregá una fila al [Registro histórico de decisiones](#14-registro-histórico-de-decisiones) con la fecha y el detalle, y actualizá las secciones correspondientes de este mismo archivo.
> 3. **Toda decisión queda fechada.** El objetivo es que cualquier IA futura entienda *qué* se decidió, *cuándo* y *por qué*, sin tener que reconstruirlo.
> 4. **Nunca gestiones Git.** No ejecutes `git commit` ni `git push` (ni crees commits). El usuario gestiona el control de versiones manualmente. Podés sugerir los comandos o dejar los cambios listos en los archivos, pero la acción de commitear/publicar la hace él.

---

## 1. Descripción del proyecto

**Alaska** es un sitio web **estático** de estudio personal con formato de blog. Cada pieza de contenido es una **entrada**, y cada entrada se organiza dentro de una **taxonomía de dos niveles**: **Área → Categoría → Entrada**.

- El objetivo pedagógico es que cada entrada se lea **como un capítulo de libro**: muy didáctica, con **analogías**, ideas clave y **ejercicios** para comprobar lo aprendido.
- El sitio es de uso personal, en **español**, y prioriza una **interfaz intuitiva**, **responsive**, con **usabilidad** y **accesibilidad** como principios transversales.

---

## 2. Stack técnico

| Elemento | Decisión |
| --- | --- |
| Framework | **Astro 5.x** (sitio estático / SSG) |
| Contenido | **Markdown** en `src/content/entradas/` con **Content Collections** (`astro:content`) y loader `glob` |
| Validación | **Zod** en `src/content.config.ts` |
| Estilos | **CSS moderno** en `src/styles/global.css` (variables, `color-mix()`, `clamp()`, grid, `position: sticky`) |
| Resaltado de código | **Shiki**, tema `github-dark`, `wrap: true` |
| Autenticación / backend | **Ninguno** (sitio 100 % estático, sin servidor) |
| Salida del build | Páginas HTML estáticas + JS *client-side* solo para interactividad (buscadores, tema, quiz) |
| Despliegue | **GitHub Pages** como *página de proyecto* (`https://jonathanarias2436.github.io/Alaska/`) vía **GitHub Actions**; requiere `base: '/Alaska/'` |

**Configuración relevante** — [astro.config.mjs](file:///c:/PROYECTOS/alaska/astro.config.mjs):

```js
export default defineConfig({
  site: 'https://jonathanarias2436.github.io',
  base: '/Alaska/',
  markdown: {
    shikiConfig: { theme: 'github-dark', wrap: true },
  },
});
```

**Scripts** — [package.json](file:///c:/PROYECTOS/alaska/package.json): `npm run dev` (servidor en `http://localhost:4321/`), `npm run build`, `npm run preview`.

---

## 3. Estructura del proyecto

```text
alaska/
├── .github/
│   └── workflows/
│       └── deploy.yml              ← despliegue automático a GitHub Pages
├── docs/
│   └── CONTEXTO-PROYECTO.md        ← este documento
├── public/
│   ├── favicon.png                 ← icono de la aplicación (circular, esquinas transparentes)
│   └── favicon.jpeg                ← imagen original (logo de la marca en la cabecera)
├── src/
│   ├── components/
│   │   ├── FilaEntrada.astro        ← fila de entrada en listados (usa urlDeEntrada)
│   │   ├── Footer.astro
│   │   ├── Header.astro             ← cabecera + enlace al buscador global
│   │   ├── MigasPan.astro           ← migas de pan (Área › Categoría › Entrada)
│   │   ├── Sidebar.astro            ← panel lateral: buscador de entrada (sticky) + TOC, o árbol de navegación
│   │   ├── TableOfContents.astro    ← índice de la entrada (headings)
│   │   └── TarjetaArea.astro
│   ├── content/
│   │   └── entradas/                ← UNA entrada = UN archivo .md (sin subcarpetas)
│   │       └── fundamentos-desarrollo-web-2026.md
│   ├── data/
│   │   └── taxonomia.ts             ← FUENTE DE VERDAD de áreas y categorías
│   ├── layouts/
│   │   ├── BaseLayout.astro         ← <html>, tema claro/oscuro, cabecera, pie
│   │   └── DocLayout.astro          ← layout de dos columnas (sidebar + contenido)
│   ├── lib/
│   │   └── contenido.ts             ← helpers (URLs, orden, metadatos, fecha, lectura)
│   ├── pages/
│   │   ├── index.astro                                  → /
│   │   ├── buscar.astro                                 → /buscar
│   │   └── areas/
│   │       ├── [area].astro                             → /areas/<area>/
│   │       └── [area]/[categoria].astro                 → /areas/<area>/<categoria>/
│   │           └── [area]/[categoria]/[entrada].astro   → /areas/<area>/<categoria>/<id>/
│   ├── styles/
│   │   └── global.css
│   └── content.config.ts            ← esquema Zod de la colección `entradas`
├── astro.config.mjs
└── package.json
```

---

## 4. Taxonomía (fuente de verdad)

La taxonomía vive **únicamente** en [taxonomia.ts](file:///c:/PROYECTOS/alaska/src/data/taxonomia.ts). **No se hardcodea** en ningún otro lugar. Si se agrega un área o una categoría, se hace aquí.

### Áreas y sus categorías

| Área (`id`) | Nombre | Color | Categorías (`id`) |
| --- | --- | --- | --- |
| `desarrollo-web` | Desarrollo Web | `#3b82f6` | `fundamentos`, `arquitectura`, `bases-de-datos`, `backend`, `frontend`, `devops`, `cloud`, `pruebas`, `seguridad` |
| `concursos-publicos` | Concursos Públicos | `#10b981` | `derecho-constitucional`, `derecho-administrativo`, `lengua-y-redaccion`, `razonamiento-logico`, `matematicas`, `informatica-general`, `actualidades`, `tributario`, `cobro-coactivo`, `gestion-publica`, `gestion-documental`, `comportamental`, `simulacros` |

Cada área se declara con `id`, `nombre`, `descripcion`, `color` y `categorias[]`; cada categoría con `id`, `nombre` y `descripcion`.

> ⚠️ **Aspecto a tener en cuenta (limitación real del esquema):** `content.config.ts` valida `area` contra `areasIds` y `categoria` contra `categoriasIds`, pero **`categoriasIds` es una lista plana con todas las categorías de todas las áreas**. Es decir, el esquema **no** verifica que la `categoria` pertenezca al `area` indicado. Esa coherencia (Área ↔ Categoría) la debe garantizar la persona/IA que crea la entrada, consultando la tabla de arriba.

---

## 5. Esquema del frontmatter de una entrada (exacto)

Definido en [content.config.ts](file:///c:/PROYECTOS/alaska/src/content.config.ts). **Estos son los únicos campos válidos** (cualquier otro campo o valor inválido rompe el build):

| Campo | Tipo | Obligatorio | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| `titulo` | string | Sí | — | Título visible de la entrada |
| `descripcion` | string | Sí | — | Resumen corto (se muestra en listados y buscador) |
| `area` | enum | Sí | — | Uno de los `id` de área: `desarrollo-web`, `concursos-publicos` |
| `categoria` | enum | Sí | — | Uno de los `id` de categoría; **debe pertenecer al área** |
| `fecha` | fecha (`YYYY-MM-DD`) | Sí | — | Se convierte con `z.coerce.date()` |
| `orden` | number | No | `0` | Orden manual dentro de la categoría (menor = primero) |
| `nivel` | enum | No | `principiante` | `principiante` \| `intermedio` \| `avanzado` |
| `etiquetas` | string[] | No | `[]` | Palabras clave para búsqueda/organización |
| `destacada` | boolean | No | `false` | Marca editorial. **Hoy no afecta el orden** (ver §6) |

**Ejemplo mínimo válido:**

```yaml
---
titulo: "Mi título"
descripcion: "Resumen de una o dos frases."
area: "desarrollo-web"
categoria: "fundamentos"
fecha: 2026-12-13
orden: 1
nivel: "principiante"
etiquetas: ["tema", "otro-tema"]
destacada: false
---
```

---

## 6. Rutas y URLs

Las URLs de las entradas siguen la **jerarquía completa** Área → Categoría → Entrada. Generadas por la ruta anidada [areas/[area]/[categoria]/[entrada].astro](file:///c:/PROYECTOS/alaska/src/pages/areas/[area]/[categoria]/[entrada].astro).

| Página | Patrón de URL |
| --- | --- |
| Inicio | `/` |
| Buscador global | `/buscar` |
| Área | `/areas/<area>/` |
| Categoría | `/areas/<area>/<categoria>/` |
| Entrada | `/areas/<area>/<categoria>/<id>/` |

**Todos los enlaces se construyen con los helpers** de [contenido.ts](file:///c:/PROYECTOS/alaska/src/lib/contenido.ts) — nunca se escriben a mano:

- `urlDeEntrada(entrada)` → `/areas/{area}/{categoria}/{id}/`
- `urlDeArea(areaId)` → `/areas/{area}/`
- `urlDeCategoria(areaId, categoriaId)` → `/areas/{area}/{categoria}/`

> 🌐 **Despliegue con `base`:** en producción (GitHub Pages, *página de proyecto*) el sitio se sirve bajo un subpath, así que las URLs reales llevan el prefijo `/Alaska/` → `https://jonathanarias2436.github.io/Alaska/areas/...`. Los helpers ya anteponen ese prefijo vía `import.meta.env.BASE_URL`, por eso **nunca escribas rutas absolutas a mano**: usá siempre `urlDeEntrada` / `urlDeArea` / `urlDeCategoria` (o `base` en el frontmatter para enlaces como el inicio o `/buscar`).

> ⚠️ **Regla de orden (oficial):** `getEntradas()` ordena por **`orden` ascendente** y, a igual `orden`, por **`fecha` descendente** (la más reciente primero). El campo `destacada` **no interviene en el orden**; es solo informativo/editorial.

> ⚠️ **Las entradas NO deben estar en subcarpetas.** El `id` de una entrada proviene de su ruta dentro de `src/content/entradas/`. La ruta `[entrada].astro` usa **un solo segmento dinámico**, así que si el archivo estuviera en una subcarpeta su `id` contendría `/` y la URL se rompería. **Un archivo plano = una entrada.**

---

## 7. Reglas para archivos de entrada

- **Un archivo = una entrada.** Ubicación: `src/content/entradas/<id>.md`.
- El **nombre del archivo ES el `id`** y se usa como último segmento de la URL. Por lo tanto debe ser una **slug**: minúsculas, sin tildes ni `ñ`, palabras separadas por guiones. Ej.: `fundamentos-desarrollo-web-2026.md`.
- **Sin subcarpetas** (ver §6).
- Formato **Markdown** (`.md`), con frontmatter YAML al inicio.
- Se permite **HTML embebido** en el Markdown para bloques especiales (`.banner`, `.quiz`, tablas, etc.), como se detalla en §8.

---

## 8. Estilo editorial y didáctico (preferencias)

Toda entrada debe sentirse como un **capítulo corto de un libro**: claro, progresivo y con refuerzo activo. Convenciones ya usadas en [fundamentos-desarrollo-web-2026.md](file:///c:/PROYECTOS/alaska/src/content/entradas/fundamentos-desarrollo-web-2026.md) y que deben repetirse:

1. **Banner de apertura** ("Cómo leer esta entrada") al inicio:

   ```html
   <div class="banner">
     <h2>Cómo leer esta entrada</h2>
     <p>Explicá brevemente el objetivo y cómo leerla.</p>
   </div>
   ```

2. **Secciones con `##` (H2)** y subsecciones con `###` (H3). El índice lateral (TOC) se arma automáticamente con los `H2` y `H3`.
3. **Analogías** que expliquen cada concepto abstracto con algo cotidiano (una casa, un restaurante, etc.), introducidas con la palabra **"Analogía:"** en negrita.
4. **Ideas clave** en cita, empezando con `> **Idea clave:** ...`.
5. **Tablas** cuando se comparan fases, categorías o herramientas.
6. **Negritas** para los términos y nombres importantes.
7. **Glosario mínimo** al final del cuerpo (opcional pero recomendado).
8. **Ejercicios para comprobar lo aprendido** al final (ver patrón de quiz abajo).
9. **Sección "Para seguir estudiando"** que enlaza con el siguiente paso natural del área.
10. **Tono:** en segunda persona ("vas a…", "podés…"), motivador y sin jerga innecesaria. Lenguaje en **español**.

### Patrón de "ejercicio / quiz" (opcional pero preferido)

Cada bloque es un `<div class="quiz">` con una pregunta, opciones como botones y una justificación oculta que se revela al acertar. **La estructura de clases es exacta** y el JS del [layout de la entrada](file:///c:/PROYECTOS/alaska/src/pages/areas/[area]/[categoria]/[entrada].astro) depende de ella:

```html
<div class="quiz">
  <p class="quiz__pregunta"><strong>1.</strong> ¿Enunciado de la pregunta?</p>
  <div class="quiz__opciones">
    <button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Opción incorrecta.</span></button>
    <button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Opción correcta.</span></button>
    <button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Otra opción incorrecta.</span></button>
  </div>
  <p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Explicación del porqué.</p>
</div>
```

- Exactamente **una** opción con `data-correcta="true"`.
- La justificación lleva `aria-live="polite"` y `hidden` (se muestra por JS al acertar).
- Las preguntas van numeradas (`<strong>1.</strong>`, `2.`, …).

---

## 9. Interfaz, usabilidad y accesibilidad (preferencias)

Principios transversales que toda nueva pantalla/componente debe respetar:

- **Usabilidad intuitiva:** navegación clara, jerarquía visual, atajos de teclado, sin elementos redundantes.
- **Accesibilidad:** `skip-link`, foco visible (`:focus-visible`), ARIA correcto (`role="search"`, `aria-live`, `aria-current`, `aria-label`), contraste suficiente.
- **Responsive:** layout de dos columnas (sidebar sticky + contenido) que colapsa a una columna en pantallas pequeñas (`@media max-width: 900px`).
- **Tema claro/oscuro:** controlado con `data-theme` en `<html>` y persistido en `localStorage`.
- **Respeto por el usuario:** `prefers-reduced-motion` y estilos de impresión (los buscadores y controles no se imprimen).
- **CSS moderno:** usar variables (`--fondo`, `--borde`, `--error`, etc.) y `color-mix()` en lugar de colores fijos; `clamp()` para tipografía fluida.

---

## 10. Buscadores (dos niveles)

1. **Buscador global** — página [/buscar](file:///c:/PROYECTOS/alaska/src/pages/buscar.astro), enlazada desde el ícono de [Header.astro](file:///c:/PROYECTOS/alaska/src/components/Header.astro).
   - El índice se genera **en build** (SSG) y el filtrado es **client-side**.
   - Normaliza (sin tildes, sin mayúsculas), usa lógica **AND** (todas las palabras deben aparecer), debounce (~120 ms), resalta con `<mark class="resaltado">`, sincroniza la URL con `?q=`, atajo `/` para enfocar y `Esc` para limpiar.
   - Sin JS, la página lista todas las entradas (degradación correcta).

2. **Buscador dentro de la entrada** — vive en el panel lateral ([Sidebar.astro](file:///c:/PROYECTOS/alaska/src/components/Sidebar.astro)), **sticky**, solo cuando se está leyendo una entrada.
   - Recorre el contenido con `TreeWalker` sobre `.prosa` (excluyendo `PRE`, `SCRIPT`, `STYLE`, `MARK`), envuelve coincidencias en `<mark class="coincidencia">` y permite navegar con anterior/siguiente (`Enter` / `Shift+Enter` / `Esc`).
   - Mapea índices normalizado→original para soportar tildes.

---

## 11. Cómo crear una nueva entrada (checklist)

1. **Confirmá la taxonomía.** Si el tema no encaja en un área/categoría existente, **preguntá al usuario** si se crea una nueva (y editala en [taxonomia.ts](file:///c:/PROYECTOS/alaska/src/data/taxonomia.ts)). No inventes categorías.
2. **Elegí `area` y `categoria`** de la tabla en §4, verificando que la categoría **pertenece** a esa área.
3. **Creá el archivo** `src/content/entradas/<slug>.md` (plano, sin subcarpetas; slug en minúsculas sin tildes).
4. **Escribí el frontmatter** con los campos de §5 (los obligatorios siempre).
5. **Decidí `orden`**: menor = aparece antes dentro de la categoría. Usá el siguiente número libre.
6. **Escribí el cuerpo** siguiendo el estilo de §8 (banner, analogías, ideas clave, tablas, glosario, ejercicios).
7. **Verificá** con `npm run build`. Debe compilar **sin errores** y generar la página `dist/areas/<area>/<categoria>/<slug>/index.html`.
8. **Si tomaste alguna decisión técnica nueva**, actualizá este documento (§14 y las secciones afectadas).

---

## 12. Plantilla completa de entrada

Copiá y adaptá. Reemplazá todos los marcadores entre `< >`.

```markdown
---
titulo: "<Título de la entrada>"
descripcion: "<Resumen de una o dos frases para listados y buscador.>"
area: "<id-de-area>"
categoria: "<id-de-categoria>"
fecha: <AAAA-MM-DD>
orden: <número>
nivel: "<principiante|intermedio|avanzado>"
etiquetas: ["<etiqueta1>", "<etiqueta2>"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Explicá en una o dos frases qué vas a aprender y cómo conviene leerla. No hace falta memorizar: la meta es entender.</p>
</div>

<Introducción: una o dos frases cortas que enganchen y expliquen por qué importa el tema.>

## <Primera sección>

<Explicación directa. Introducí el concepto principal.>

**Analogía:** <compará el concepto con algo cotidiano.>

> **Idea clave:** <la idea que querés que quede grabada.>

### <Subsección opcional>

<Detalle, con negritas en los términos importantes.>

## <Siguiente sección>

<Desarrollo. Usá tablas si estás comparando opciones.>

| <Columna A> | <Columna B> |
| --- | --- |
| <fila> | <fila> |

## Glosario mínimo

- **<Término>:** <definición breve.>

## Ejercicios para comprobar lo aprendido

Resolvé cada pregunta eligiendo **una sola opción** (A, B o C). Si acertás, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
  <p class="quiz__pregunta"><strong>1.</strong> <Enunciado de la pregunta>?</p>
  <div class="quiz__opciones">
    <button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto"><Opción incorrecta.></span></button>
    <button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto"><Opción correcta.></span></button>
    <button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto"><Otra opción incorrecta.></span></button>
  </div>
  <p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <Explicá el porqué.></p>
</div>

## Para seguir estudiando

<Enlazá el siguiente paso natural dentro del área o categoría.>
```

---

## 13. Despliegue (GitHub Pages)

El sitio se publica en **GitHub Pages** como **página de proyecto**, en:

**https://jonathanarias2436.github.io/Alaska/**

Repositorio: `https://github.com/jonathanarias2436/Alaska` (rama `main`).

- **Configuración de Astro** ([astro.config.mjs](file:///c:/PROYECTOS/alaska/astro.config.mjs)): `site: 'https://jonathanarias2436.github.io'` y `base: '/Alaska/'`.
- **Automatización:** [.github/workflows/deploy.yml](file:///c:/PROYECTOS/alaska/.github/workflows/deploy.yml) usa `withastro/action@v3` (build + subida del artefacto) y `actions/deploy-pages@v4` (publicación). Se ejecuta en cada push a `main` y también a mano (`workflow_dispatch`).
- **Requisito en GitHub:** en el repo → *Settings → Pages → Build and deployment → Source* debe estar en **GitHub Actions**.

> ⚠️ **Clave por ser página de proyecto:** como el sitio se sirve bajo `/Alaska/`, **todo enlace interno debe incluir el `base`**. No escribas nunca `href="/algo"` a mano:
> - Usá los helpers `urlDeEntrada` / `urlDeArea` / `urlDeCategoria` (ya anteponen `import.meta.env.BASE_URL`).
> - Para enlaces sueltos (inicio, `/buscar`), leé `const base = import.meta.env.BASE_URL` en el frontmatter del componente y usá `href={base}` o `href={`${base}buscar/`}`.
>
> Si en el futuro se pasa a página de usuario (`<usuario>.github.io`) o a dominio propio, hay que **quitar** `base` (dejarlo en `/`); los helpers siguen funcionando porque `BASE_URL` sería `/`.

> 💡 **Verificar con `base` localmente:** `npm run build` genera `dist/` con las rutas ya prefijadas; `npm run preview` sirve ese resultado respetando el `base`.

---

## 14. Registro histórico de decisiones

> **Cómo usarlo:** agregá **una fila por decisión**, con la fecha (`AAAA-MM-DD`) en que se tomó, y actualizá también la sección temática correspondiente de este documento. No borres filas antiguas: el historial es acumulativo.
>
> *Las decisiones anteriores a la creación de este documento se registran con fecha de recopilación (2026-12-13); sus fechas originales no quedaron registradas.*

| Fecha | Decisión | Detalle / justificación |
| --- | --- | --- |
| 2026-12-13 | **Stack: Astro + Content Collections + Markdown** | Sitio estático de estudio, contenido en Markdown validado con Zod. Sin backend. |
| 2026-12-13 | **Taxonomía de dos niveles (Área → Categoría → Entrada)** | Fuente de verdad en `src/data/taxonomia.ts`. Áreas iniciales: `desarrollo-web` (#3b82f6) y `concursos-publicos` (#10b981). |
| 2026-12-13 | **Esquema de frontmatter** | Campos y defaults definidos en `src/content.config.ts` (ver §5). |
| 2026-12-13 | **Ruta de entradas con área y categoría en la URL** | Se pasó de `/entradas/<id>/` a `/areas/<area>/<categoria>/<id>/` mediante `areas/[area]/[categoria]/[entrada].astro`. Se eliminó la ruta antigua. Enlaces vía helper `urlDeEntrada`. |
| 2026-12-13 | **Orden de entradas** | `orden` ascendente y, a igual orden, `fecha` descendente. `destacada` no incide en el orden (se corrigió el comentario del helper para que coincida). |
| 2026-12-13 | **Layout de dos columnas con sidebar sticky** | `DocLayout` + `.contenedor--docs`; en móvil colapsa a una columna (≤ 900px). |
| 2026-12-13 | **Buscador global** | Página `/buscar`: índice generado en build + filtrado client-side, normalización sin tildes, lógica AND, resaltado, `?q=`, atajos `/` y `Esc`, `aria-live`. |
| 2026-12-13 | **Buscador dentro de la entrada** | En el sidebar (sticky), con `TreeWalker` sobre `.prosa`, resaltado de coincidencias y navegación anterior/siguiente. |
| 2026-12-13 | **Tema claro/oscuro** | `data-theme` en `<html>` + `localStorage`. |
| 2026-12-13 | **Estilo didáctico "como un libro"** | Banner de apertura, analogías, ideas clave, tablas, glosario y ejercicios tipo quiz (ver §8). |
| 2026-12-13 | **Creación de este documento** | `docs/CONTEXTO-PROYECTO.md` como fuente de contexto para futuras IA, con la obligación de mantenerse actualizado. |
| 2026-12-13 | **Despliegue en GitHub Pages (página de proyecto)** | `site: 'https://jonathanarias2436.github.io'` y `base: '/Alaska/'` en `astro.config.mjs`. Los enlaces internos se hicieron conscientes del `base` vía `import.meta.env.BASE_URL` (`contenido.ts`, `Header.astro`, `MigasPan.astro`). |
| 2026-12-13 | **Automatización de despliegue** | Workflow `.github/workflows/deploy.yml` con `withastro/action@v3` (build + artefacto) y `actions/deploy-pages@v4` (publicación); se dispara con push a `main` y `workflow_dispatch`. |
| 2026-12-13 | **Nuevas categorías en Concursos Públicos** | Se agregaron 6 categorías a `concursos-publicos` en `taxonomia.ts`: `tributario`, `cobro-coactivo` (nombre visible "Embargos, secuestros y títulos ejecutivos"), `gestion-publica`, `gestion-documental`, `comportamental` y `simulacros`. Motivo: clasificar los insumos de `insumos-local/concurso-publico`. |
| 2026-12-13 | **Plan de entradas desde insumos locales** (no ejecutado aún) | ~48 entradas nuevas con granularidad **1 por archivo** (~26 conceptuales + ~22 simulacros). Los simulacros se publicarán como **entradas-quiz** dentro de la categoría `simulacros`. Los 7 audios (mp3) irán como **complementos** dentro de sus entradas. |
| 2026-12-13 | **Alojamiento de audios: `public/audios/`** | Se descartó `src/assets/` porque las entradas son Markdown (`.md`) y Markdown no puede importar assets; se usarán archivos en `public/audios/` referenciados por URL. |
| 2026-12-13 | **Insumos pendientes de OCR** | 4 `.docx` de DIAN (`simulacros/`) y 3 PDF de MIPG (`simulacros/revisar-mipg-cambio/`) no son extraíbles como texto (contenido en imágenes / glifos); se resolverán con OCR. `razonamiento-logico-v1` se incluirá completo (las preguntas con figuras necesitarán imágenes). |
| 2026-12-13 | **Primeras entradas conceptuales creadas (categoría `derecho-constitucional`)** | 3 entradas en `src/content/entradas/`: `constitucion-politica.md` (orden 1), `estructura-del-estado.md` (orden 2) y `organizacion-territorial.md` (orden 3). Área `concursos-publicos`, nivel `principiante`. Fuente: `insumos-local/concurso-publico/generalidades/`. Se crearon en estilo "libro" (banner, analogías, tablas, glosario y ejercicios quiz, que **no venían en los insumos**). Build verificado: 30 páginas. |
| 2026-12-13 | **Entradas conceptuales creadas (categoría `derecho-administrativo`)** | 3 entradas: `derecho-de-peticion-ley-1755.md` (orden 4), `contencioso-administrativo-ley-1437.md` (orden 5) y `acta-de-informe-de-gestion-ley-951.md` (orden 6). Estilo "libro" con quiz creados (no venían en los insumos). |
| 2026-12-13 | **Entradas conceptuales creadas (5 categorías más)** | 20 entradas: `informatica-general` (`operaciones-basicas`, `word`, `excel`, `powerpoint`, `outlook`, `aplicaciones-de-microsoft`), `tributario` (`impuestos-nacionales-departamentales-y-municipales-2026`, `evasion-elusion-contrabando-y-ley-de-transparencia`, `cobro-persuasivo`, `medidas-cautelares`), `cobro-coactivo` (`embargos-ley-1564`, `bienes-inembargables-ley-1564`, `secuestro-ley-1564`, `titulos-ejecutivos-ley-1564`), `gestion-publica` (`mipg`, `furag`, `sigep-ii`, `suit`), `gestion-documental` (`archivo-general-de-la-nacion-acuerdo-001-de-2024`) y `comportamental` (`competencias-comportamentales`). Fuente: `insumos-local/concurso-publico/generalidades/`. |
| 2026-12-13 | **Parte conceptual del plan ejecutada (26 entradas)** | Se completó la parte conceptual del plan (1 entrada por insumo conceptual). Build verificado: **53 páginas** (27 entradas: 1 de `desarrollo-web` + 26 de `concursos-publicos`). |
| 2026-12-13 | **Hallazgo: dimensiones del MIPG** | El insumo `mipg.docx` enumera **6** dimensiones (no 7). La entrada `mipg.md` respeta la fuente y no afirma un total que la contradiga. |
| 2026-12-13 | **Estado de los simulacros (pendiente)** | Se extrajeron los 19 `.docx` de `insumos-local/concurso-publico/generalidades/simulacros/`. Resultado: los 4 `.docx` de DIAN salen corruptos (glifos ilegibles) → requieren OCR; `razonamiento-logico-v1` trae preguntas con figuras (necesitan imágenes); varios insumos traen preguntas y opciones **sin marcar la respuesta correcta** (habría que deducirla). Los 3 PDF de MIPG siguen sin extraer. |
| 2026-12-13 | **Simulacros creados (9 entradas nuevas)** | Se crearon las entradas-quiz en `src/content/entradas/`: `simulacro-comportamental-profesional-v1` (orden 5, 21 preguntas), `simulacro-comportamental-profesional-v2` (6, 20), `simulacro-comportamental-tecnico-v1` (7, 22), `simulacro-comportamental-tecnico-v2` (8, 20), `simulacro-razonamiento-analitico-categorial-v1` (11, 25), `simulacro-razonamiento-analitico-categorial-v2` (12, 25), `simulacro-razonamiento-logico-v1` (13, 25; 15 preguntas con figura incluidas con nota), `simulacro-1-2025` (14, 48) y `simulacro-2-2025` (15, 37). Estilo entrada-quiz de §8. Las preguntas apoyadas en cuadros/imágenes se incluyeron marcadas con `<p class="quiz__nota">`. Build verificado: **68 páginas**. Total de la categoría `simulacros`: 15 entradas (440 preguntas). |
| 2026-12-13 | **Corrección de descripciones (conteo de preguntas)** | Se ajustaron las `descripcion` para que digan el número real de preguntas transcritas del insumo: `simulacro-comportamental-profesional-v1` (19→21), `simulacro-comportamental-profesional-v2` (19→20), `simulacro-comportamental-tecnico-v1` (19→22) y `simulacro-comportamental-tecnico-v2` (19→20). Se priorizó la fidelidad al insumo (incluir todas las preguntas) sobre el conteo estimado inicial. |
| 2026-12-13 | **Reconocimiento de insumos pendientes y decisión de posponerlos** | Se revisó el estado de los 3 grupos pendientes con herramientas locales (Node + `tesseract.js` y `pdf-parse`). Hallazgos: (1) **Los 3 PDF de `simulacros/revisar-mipg-cambio/` son en realidad "Simulacro 1, 2 y 3 de 2025"** y son **texto extraíble** (no requerían OCR); los simulacros **1 y 2 son copias idénticas** de las entradas ya creadas `simulacro-1-2025` (48 preguntas) y `simulacro-2-2025` (37); el **"tercero" (Simulacro 3, 50 preguntas)** es el único nuevo. (2) **Los 4 `.docx` de DIAN son documentos escaneados** (texto rasterizado en ~850 imágenes de línea cada uno); el **OCR sí funciona** (confianza 91–95, español legible con tildes faltantes). (3) Los **7 `.mp3`** requieren transcripción (Whisper); varios temas ya tienen entrada. **Decisión del usuario: posponer los tres grupos** (no crear MIPG/Simulacro 3, no hacer OCR de DIAN, no transcribir audios) por ahora. |
| 2026-12-13 | **Nueva entrada en `desarrollo-web` / `fundamentos`: REST y Postman** | Se creó `rest-y-postman.md` (área `desarrollo-web`, categoría **`fundamentos`** —elegida por el usuario—, `orden` 2, nivel `principiante`). Contenido para principiantes: qué es REST (recursos, stateless), métodos HTTP (GET/POST/PUT/PATCH/DELETE e idempotencia), estructura de la **petición** (método, URL, path/query params, headers, body), estructura de la **respuesta** (línea de estado, headers, body), **códigos de estado** (familias 1xx–5xx y los más comunes), uso de **Postman** paso a paso, buenas prácticas, chuleta, glosario y **20 ejercicios tipo quiz** (ampliados desde 8, a petición del usuario). Estilo "libro" de §8. Build verificado limpio: **69 páginas**. |
| 2026-12-13 | **Ampliación de quizzes a ≥20 preguntas en `desarrollo-web`** | A pedido del usuario, **todas las entradas del área `desarrollo-web`** quedan con **mínimo 20 preguntas** de quiz: `fundamentos-desarrollo-web-2026.md` (7→**20**), `rest-y-postman.md` (ya estaba en 20) y `arquitectura-hexagonal-vs-limpia-java.md` (12→**20**). Verificado con Grep: 20 `quiz__pregunta` y 20 `data-correcta="true"` por archivo. El resto de áreas quedó **sin cambios** (la petición se limitó a `desarrollo-web`). Build verificado limpio: **70 páginas**. |
| 2026-12-13 | **Nueva entrada en `desarrollo-web` / `arquitectura`: hexagonal vs. arquitectura limpia (Java)** | Se creó `arquitectura-hexagonal-vs-limpia-java.md` (área `desarrollo-web`, categoría **`arquitectura`** —elegida por el usuario—, `orden` 1, nivel **`intermedio`** —elegido por el usuario—, primera entrada de esa categoría). Contenido: el problema del acoplamiento, **arquitectura hexagonal** (puertos y adaptadores), **arquitectura limpia** (capas concéntricas y regla de dependencia), comparación entre ambas, **ejemplo completo en Java** (dominio con `record`, puertos, caso de uso, adaptadores en memoria/JPA/REST, DTOs, cableado y test sin base de datos), **principios de código limpio** (DIP, SRP, inmutabilidad, nombres), **cuándo y cómo cambiar de tecnología** (señales, pasos, ejemplos de cambio de base de datos y de servicio externo, advertencias de migración), consideraciones/errores de principiante, chuleta, glosario y **20 ejercicios tipo quiz** (ampliados desde 12, a petición del usuario). Estilo "libro" de §8 (sin backticks dentro del HTML de quiz/banner). Build verificado: **70 páginas**. |
| 2026-12-13 | **Nueva entrada en `desarrollo-web` / `cloud`: conceptos básicos de Azure y despliegue** | Se creó `azure-conceptos-basicos-despliegue.md` (área `desarrollo-web`, categoría **`cloud`** —elegida por el usuario—, `orden` 1, nivel **`principiante`** —elegido por el usuario—, primera entrada de esa categoría). Contenido para principiantes: **organización de Azure** (cuenta/Entra ID → suscripción → grupo de recursos → recurso, y regiones); **tipos de autenticación** para gestionar servicios (usuario + MFA/condicional/PIM; aplicaciones: identidad administrada, entidad de servicio, claves/cadenas, token SAS, clave de API; herramientas: portal, Azure CLI, Cloud Shell, SDKs); **permisos con RBAC** (rol + alcance, herencia, roles *Reader*/*Contributor*/*Owner*/*User Access Administrator*, mínimo privilegio); **servicios básicos de despliegue** (frontend: Static Web Apps/Storage estático/Front Door; backend: App Service/Container Apps/Functions/ACI/AKS; bases de datos: Azure SQL/PostgreSQL/Cosmos DB; caché: Azure Cache for Redis; colas: Storage Queues/Service Bus/Event Grid/Event Hubs; almacenamiento: Blob/Files/Disks; transversales: Key Vault/Monitor/Application Insights/ACR); ejemplo de arquitectura; red y seguridad básica; costos; consideraciones para principiantes; chuleta; glosario y **20 ejercicios tipo quiz**. Estilo "libro" de §8 (sin backticks dentro del HTML de quiz/banner). Build verificado: **71 páginas**. |
| 2026-12-13 | **Diagramas ASCII en las entradas de arquitectura, REST y Azure** | A pedido del usuario, se añadieron **diagramas ASCII** (dentro de bloques de código ```` ```text ````) a tres entradas de `desarrollo-web`, para facilitar su comprensión. Se eligió **ASCII y no Mermaid** porque el proyecto no tiene librería de diagramas y se prefirió **no añadir dependencias** (decisión confirmada por el usuario). Diagramas añadidos: en `arquitectura-hexagonal-vs-limpia-java.md` → código acoplado vs. separado, puertos/adaptadores (hexagonal), capas concéntricas (limpia), recorrido de una petición y antes/después del cambio de adaptador. En `rest-y-postman.md` → cliente/servidor, método↔CRUD, anatomía de la petición, anatomía de la respuesta y familias de códigos de estado. En `azure-conceptos-basicos-despliegue.md` → jerarquía (cuenta→suscripción→grupo de recursos→recurso), dos mundos de autenticación (personas vs. aplicaciones) y flujo de identidad administrada. Estilo y convenciones de §8. Build verificado limpio: **71 páginas**. |
| 2026-12-13 | **Nueva entrada en `desarrollo-web` / `fundamentos`: concurrencia y paralelismo** | Se creó `concurrencia-y-paralelismo.md` (área `desarrollo-web`, categoría **`fundamentos`** —elegida por el usuario—, `orden` 3, nivel **`principiante`** —elegido por el usuario—). Contenido para principiantes: **distinción concurrencia vs. paralelismo** (organizar vs. ejecutar); **nivel sistema operativo** (programa/proceso/hilo, memoria compartida vs. aislada, planificador, timeslice, cambio de contexto, preempción, estados del hilo); **nivel procesador** (núcleos, hiperhilo/SMT, frecuencia, jerarquía de cachés L1/L2/L3 y coherencia entre núcleos, memoria jerárquica); **nivel aplicación** (hilo por petición, thread pool, tareas/futures, bloqueante vs. no bloqueante, `async/await`, corrutinas, event loop, CPU-bound vs. I/O-bound); **programación convencional vs. reactiva** (imperativa/bloqueante vs. flujos/no bloqueante, Reactive Streams, backpressure, tabla comparativa, cuándo usar cada una); **peligros** (condición de carrera, sección crítica, mutex, deadlock, estado compartido mutable e inmutabilidad); **ley de Amdahl** y el mito de "más hilos = más rápido"; chuleta, glosario, **20 ejercicios tipo quiz** y siguientes pasos. Incluye **diagramas ASCII** en bloques ```` ```text ```` (concurrencia vs. paralelismo, proceso con hilos, planificador/timeslice, CPU con cachés, bloqueante vs. no bloqueante, CPU-bound vs. I/O-bound, condición de carrera). Estilo "libro" de §8 (sin backticks dentro del HTML de quiz/banner). Build verificado limpio: **72 páginas**. |
| 2026-12-13 | **Integración de Mermaid para diagramas** | A pedido del usuario (que eligió **"Instalar Mermaid"** frente a mantener solo ASCII), se habilitó el render de diagramas **Mermaid** en todo el sitio: (1) dependencia `mermaid` añadida con `npm install`; (2) en `astro.config.mjs` se agregó un **plugin remark** (`remarkMermaid`) que convierte los bloques ```` ```mermaid ```` en `<pre class="mermaid">` con el contenido escapado, **evitando que Shiki los resalte** (`markdown.remarkPlugins`); (3) estilos en `src/styles/global.css` (`.prosa pre.mermaid`, con fallback `.prosa pre.mermaid:not([data-processed])`) para neutralizar el fondo de bloque de código y dar aspecto de figura; (4) en `[entrada].astro` un script que, **solo si existen** `pre.mermaid`, importa `mermaid` de forma diferida y ejecuta `mermaid.run(...)` con el tema claro/oscuro según `data-theme`. Verificado en el HTML generado (`pre.mermaid` presentes, sin restos de `language-mermaid`/Shiki). |
| 2026-12-13 | **Reescritura completa de la entrada de Azure (Service Principal, Managed Identity, flujo auth y RBAC)** | A pedido del usuario (rol de arquitecto de soluciones Azure / experto en Entra ID y documentación educativa), se **reescribió por completo** `azure-conceptos-basicos-despliegue.md` como capítulo de estudio, validado contra 4 fuentes oficiales de Microsoft Learn. Se profundizó donde el original era superficial: **App Registration vs. Application Object vs. Service Principal** (con la corrección explícita de que **no son equivalentes**), identificadores (**Application/client ID**, **Directory/tenant ID**, **Object ID**, **client secret**) y por qué no confundirlos; **Managed Identity** (por qué existe, identidad especial representada por un service principal **sin application object**, dos tipos **system-assigned** vs. **user-assigned** con tabla comparativa y ejemplos, obtención de token sin gestionar secretos); **4 escenarios prácticos** (App Service + Key Vault, dos apps al mismo Key Vault, app fuera de Azure con certificado/federación, pipeline CI/CD con Workload Identity Federation); **flujo completo de autenticación/autorización** en pasos numerados con **diagrama de secuencia Mermaid** (claims, `aud`, y la idea clave de que un token válido **no** implica permiso); **Azure RBAC** (asignación = principal + rol + scope, 4 niveles de scope, modelo aditivo, planos de **control** vs. **datos**: Contributor **no** da acceso a datos); errores **401 vs. 403**; conservación y mejora de la organización de Azure, MFA/Conditional Access/PIM, servicios de despliegue (frontend/backend/BD/caché/mensajería/almacenamiento/Key Vault/monitorización/ACR), redes y costos, ejemplo de tienda, **glosario actualizado**, **20 preguntas quiz** y **7 preguntas de repaso** de comprensión y **fuentes oficiales**. Se reemplazaron los **diagramas ASCII** de esta entrada por **13 diagramas Mermaid**. Estilo "libro" de §8. Build verificado limpio: **72 páginas**. |
| 2026-12-13 | **Paso de los diagramas ASCII restantes a Mermaid (arquitectura, REST y concurrencia)** | A pedido del usuario se convirtieron a **Mermaid** los diagramas de las tres entradas que seguían con ASCII. **Alcance acordado con el usuario ("solo diagramas reales"):** se convierten los diagramas de **arquitectura, relación y flujo**; se conservan como texto monoespaciado los fragmentos que dependen de la alineación (anatomía de la petición y descomposición de la URL en REST; barras de CPU-bound/I-O-bound, comparación de código y cifras de Amdahl en concurrencia). Resultado: en `arquitectura-hexagonal-vs-limpia-java.md` → **6 Mermaid** (problema del acoplamiento, puertos/adaptadores, capas concéntricas, pila de 3 capas, recorrido de una petición, antes/después del adaptador); en `rest-y-postman.md` → **4 Mermaid** (cliente/servidor, árbol de métodos, petición vs. respuesta, familias de códigos); en `concurrencia-y-paralelismo.md` → **6 Mermaid** (concurrencia vs. paralelismo, proceso/hilos, planificador, jerarquía de cachés, bloqueante vs. no bloqueante, condición de carrera con `sequenceDiagram`) y 13 en Azure. Verificado en el HTML generado (`pre.mermaid` por entrada) y build limpio: **72 páginas**. |
| 2026-12-13 | **Mejoras de UI/UX con la skill `ui-ux-pro-max` (accesibilidad, táctil y calidad)** | A pedido del usuario ("utiliza este skill .agents para mejorar la aplicación") se auditó el sitio con la skill `ui-ux-pro-max` y se aplicaron **4 áreas de mejora** (aprobadas por el usuario). **(1) Contraste accesible:** se subió `--texto-tenue` para alcanzar **≥4.5:1** sobre el fondo más claro/oscuro donde se usa, sin cambiar la identidad: claro `#8b94a3` → **`#626c7a`** (~5.0:1) y oscuro `#6f7a89` → **`#7f8896`** (~4.7:1). Afecta fechas, tiempo de lectura, migas, pie, estado del buscador en-entrada y demás metadatos. **(2) Panel móvil accesible:** en `BaseLayout.astro`, cuando el panel lateral está cerrado en móvil (≤900px) se aplica **`inert`** (deja de ser tabulable y de accesible) y se gestiona el **foco** (entra al panel al abrir, vuelve al botón de menú al cerrar); al cruzar el breakpoint se reajusta el estado. **(3) Táctil y consistencia:** se eliminó la reducción a 38px en `@media (max-width: 420px)`; en `@media (pointer: coarse)` los `.boton-icono` (cabecera + navegación del buscador en-entrada) pasan a **44px** (WCAG 2.5.5) y el botón de limpiar amplía su área pulsable con un `::after` (sin cambiar el círculo visible). Se unificó el **chip de nivel** a **"Nivel <nivel>"** en listados (`FilaEntrada.astro`) y en la entrada (`[entrada].astro`). **(4) Detalles y calidad:** se añadió **`<meta name="theme-color">`** que se sincroniza con el tema (claro `#ffffff` / oscuro `#0c1016`, actualizado en el script inline y en el toggle); se **deduplicó** `.contenedor` en `global.css` (quedaba definido dos veces); y el **quiz** ahora muestra un símbolo **✓/✗** (además del color) en la opción elegida, para no depender solo del color. Build verificado limpio: **72 páginas**. |
| 2026-12-14 | **Icono de la aplicación (favicon) reemplazado por `ico.jpeg`** | A pedido del usuario se reemplazó el favicon embebido (un SVG `data:` con una "A" sobre fondo azul) por la imagen `ico.jpeg` que proporcionó (copia en `C:\PROYECTOS\ico.jpeg`, 1024×1024, ~562 KB). Se creó la carpeta **`public/`** (no existía) y la imagen quedó como **`public/favicon.jpeg`**. En `BaseLayout.astro` el favicon pasó de la cadena SVG a **`` `${import.meta.env.BASE_URL}favicon.jpeg` ``**, para que resuelva tanto con la base `/Alaska/` (GitHub Pages) como con `/` (compilación para la app). Build verificado: **72 páginas**; el HTML generado referencia `/Alaska/favicon.jpeg` y `dist/favicon.jpeg` se copia correctamente. |
| 2026-12-14 | **El icono `ico.jpeg` también reemplaza el logo de la marca (navbar)** | A pedido del usuario se extendió el cambio del icono al encabezado. En `Header.astro` el `<span class="marca__logo">A</span>` (la "A" sobre degradado) se reemplazó por `<img class="marca__logo" src={\`${base}favicon.jpeg\`} …>`. En `global.css` se ajustó `.marca__logo` a uso de imagen (`display:block`, mismo 36×36, `border-radius:10px`, `object-fit:cover`) y se retiró el degradado y el glifo "A". Build verificado: **72 páginas**; el navbar del HTML generado apunta a `/Alaska/favicon.jpeg`. |
| 2026-12-14 | **Favicon redondo: nuevo `favicon.png` circular con esquinas transparentes** | A pedido del usuario ("que no quede un icono cuadrado cuando se ve desde la pestaña del navegador") se generó **`public/favicon.png`** (256×256, ~148 KB) a partir de `ico.jpeg`. Proceso: se recortó el margen blanco (bbox del contenido ≈ 40..984) y se aplicó una **máscara circular anti-aliased** (se conserva el RGB del recorte y se toma el alpha de la elipse, hecho con `System.Drawing` + `LockBits`) para dejar las esquinas **transparentes** y sin borde oscuro. El usuario eligió la forma **círculo**. En `BaseLayout.astro` el favicon pasó de `favicon.jpeg` a **`favicon.png`** (sigue usando `BASE_URL`). El **logo de la cabecera** (navbar) continúa con `favicon.jpeg` y su `border-radius` en CSS. Build verificado: **72 páginas**; `dist/favicon.png` se copia y el HTML referencia `/Alaska/favicon.png`. |

---

## 15. Mantenimiento de este documento

- **Actualizá las secciones temáticas** (§2–§13) cuando cambie una decisión vigente.
- **Agregá una fila fechada** en §14 por cada decisión nueva.
- Si una decisión **reemplaza** a otra, dejá la antigua en el historial y anotá que quedó obsoleta (no la borres).
- **Ante cualquier duda no cubierta aquí, preguntá al usuario antes de actuar.**
