---
titulo: "REST y Postman: entender y probar APIs desde cero"
descripcion: "Guía para principiantes sobre qué es una API REST y cómo probarla con Postman: métodos HTTP, estructura de la petición y de la respuesta, códigos de estado, con ejemplos y ejercicios."
area: "desarrollo-web"
categoria: "fundamentos"
fecha: 2026-12-13
orden: 2
nivel: "principiante"
etiquetas: ["REST", "API", "Postman", "HTTP", "JSON", "backend"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Pensada como un capítulo inicial. No hace falta memorizar nada: la meta es que entiendas <strong>qué es REST</strong> y que salgas sabiendo <strong>hacer tu primera petición en Postman</strong>. Leé las ideas cortas, quedate con las analogías y resolvé los ejercicios al final.</p>
</div>

Cuando dos programas necesitan hablar entre sí (tu página web y el servidor, tu app y la base de datos, tu código y el de otra empresa), casi siempre lo hacen por una **API**. Y la forma más común de API es **REST**. En esta entrada vas a entender qué significa eso y, lo más importante, **lo vas a ver con tus propios ojos**: con **Postman** vas a enviar peticiones reales y leer las respuestas.

## ¿Qué es REST?

**REST** (*Representational State Transfer*) no es un lenguaje ni un programa: es un **estilo de diseño** para APIs. Una API "REST" organiza todo alrededor de **recursos**.

Un **recurso** es cualquier "cosa" de tu sistema: un usuario, un producto, un libro, un pedido. Cada recurso tiene:

1. Una **dirección única** (una URL), y
2. Una **representación**, normalmente en **JSON**.

La regla es simple: **se piden recursos con direcciones claras, y se manipulan con las operaciones del protocolo HTTP**.

**Analogía:** pensá en una **biblioteca**. Hay libros (recursos), y cada uno tiene su **ubicación** (la URL). No entras a revolver los estantes por dentro: pedís por la ubicación y te traen el libro. Y podés hacer cuatro cosas básicas: **consultarlo**, **agregar uno nuevo**, **actualizarlo** o **darlo de baja**.

### Las ideas que definen a REST

- **Recursos con nombre claro:** todo gira en torno a "cosas" (`/libros`, `/usuarios`, `/pedidos`), no a acciones.
- **Direcciones únicas:** cada recurso se identifica con una URL, y una URL **nunca se comparte** entre recursos distintos.
- **Operaciones del protocolo:** se usan los **métodos HTTP** (GET, POST, PUT, PATCH, DELETE) en lugar de inventar nombres de acciones.
- **Sin estado (stateless):** cada petición es **independiente**. El servidor **no recuerda** la petición anterior; todo lo que necesita (por ejemplo, quién eres) viaja **dentro de cada petición**.

> **Idea clave:** en REST, la URL dice **qué cosa** quieres, y el método HTTP dice **qué quieres hacer con ella**. `GET /libros/42` es "dame el libro 42". La acción no está en la URL, está en el método.

Así viaja la información en cualquier API REST:

```text
        CLIENTE                              SERVIDOR (API REST)
  (navegador, app, Postman)
  ┌──────────────────┐   petición HTTP     ┌──────────────────┐
  │  GET /v1/libros  │ ──────────────────▶ │  procesa la      │
  │                  │                     │  petición        │
  │                  │ ◀────────────────── │                  │
  └──────────────────┘   respuesta JSON    └────────┬─────────┘
                                                    │ consulta
                                           ┌────────▼─────────┐
                                           │   Base de datos  │
                                           └──────────────────┘
```

## Los métodos HTTP (los "verbos")

Existen varios métodos, pero de arranque te alcanza con **cinco**. Cada uno hace una operación sobre un recurso:

```text
  La URL dice QUÉ cosa;  el método dice QUÉ hacer con ella.

        Recurso:  /v1/libros
                        │
     ┌──────────────────┼──────────────────┬───────────────┐
     ▼                  ▼                  ▼               ▼
    GET               POST                PUT           DELETE
   leer              crear           reemplazar         borrar
  (la lista)       (uno nuevo)     (uno existente)  (uno existente)
```

| Método | Qué hace | Ejemplo | ¿Idempotente? |
| --- | --- | --- | --- |
| **GET** | Leer un recurso (o una lista) | `GET /libros` | Sí |
| **POST** | Crear un recurso nuevo | `POST /libros` | No |
| **PUT** | Reemplazar un recurso **completo** | `PUT /libros/42` | Sí |
| **PATCH** | Modificar un recurso **en parte** | `PATCH /libros/42` | No necesariamente |
| **DELETE** | Eliminar un recurso | `DELETE /libros/42` | Sí |

¿Qué significa **idempotente**? Que puedes repetir la **misma** petición muchas veces y el resultado final no cambia. Pedir un libro con `GET` dos veces da el mismo libro; borrar con `DELETE` dos veces deja el recurso borrado. En cambio, enviar el **mismo `POST`** dos veces suele crear **dos** recursos: por eso **no** es idempotente.

**Analogía de los métodos:** imagina una **lista de tareas**. `GET` es *mirarla*; `POST` es *anotar una tarea nueva*; `PUT` es *reescribir una tarea completa*; `PATCH` es *tachar y corregir solo una palabra*; `DELETE` es *borrar la tarea*.

También existen dos métodos que verás de vez en cuando:

- **HEAD:** como `GET`, pero devuelve **solo las cabeceras**, sin el cuerpo.
- **OPTIONS:** pregunta **qué se permite** hacer sobre un recurso (se usa mucho en CORS).

> **Idea clave:** **GET** nunca debe cambiar nada en el servidor. Si buscas un recurso, es `GET`. Si creas uno nuevo, es `POST`.

## La estructura de una petición (el *request*)

Toda petición que envías a una API REST tiene la misma anatomía, sin importar la herramienta. Estas son sus partes:

1. **Método:** `GET`, `POST`, etc.
2. **URL (endpoint):** la dirección del recurso.
3. **Parámetros de ruta (path params):** van dentro de la URL e identifican un recurso concreto.
4. **Parámetros de consulta (query params):** van después de `?` y sirven para filtrar, ordenar o paginar.
5. **Cabeceras (headers):** metadatos de la petición.
6. **Cuerpo (body):** los datos que envías (solo en `POST`, `PUT` y `PATCH`).

```text
  ┌────────────────────────── PETICIÓN (request) ───────────────────────────┐
  │  Método:   POST                                                          │
  │  URL:      https://api.biblioteca.com/v1/libros?incluir=autor            │
  │  Headers:  Content-Type: application/json                                │
  │            Accept: application/json                                      │
  │            Authorization: Bearer <token>                                 │
  │  Body:     { "titulo": "Rayuela", "autor": "Cortázar", "anio": 1963 }    │
  └──────────────────────────────────────────────────────────────────────────┘
```

Veamos un ejemplo concreto. Digamos que nuestra API vive en `https://api.biblioteca.com` y tiene recursos `/libros`.

**1. La URL** se descompone así:

```text
https://api.biblioteca.com/v1/libros/42?incluir=autor
└─┬─┘ └──────┬────────┘ └┬┘ └──┬──┘ └┬┘ └─────┬──────┘
esquema     dominio    versión recurso path  query param
```

- `/v1` es la **versión** de la API.
- `/libros` es el **recurso**.
- `/42` es un **path param**: el identificador del libro 42.
- `?incluir=autor` es un **query param**: pedimos que la respuesta incluya al autor.

**2. Las cabeceras (headers)** son los "datos del sobre". Las que más verás:

| Header | Para qué sirve |
| --- | --- |
| `Content-Type: application/json` | Le dice al servidor **en qué formato envías** el cuerpo. |
| `Accept: application/json` | Le dice al servidor **en qué formato quieres** la respuesta. |
| `Authorization: Bearer <token>` | Prueba **quién eres** (autenticación). |

**3. El cuerpo (body)** solo existe cuando envías datos (crear o modificar). Normalmente es JSON:

```http
POST /v1/libros HTTP/1.1
Host: api.biblioteca.com
Content-Type: application/json
Accept: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...

{
  "titulo": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "anio": 1967
}
```

> **Idea clave:** si haces un `GET`, normalmente **no** mandas cuerpo: estás *pidiendo*, no *enviando* datos. El cuerpo aparece cuando **creas** o **modificas**.

## La estructura de una respuesta (el *response*)

El servidor contesta con la misma anatomía, pero al revés. Una respuesta tiene **tres partes**:

1. **Línea de estado:** la versión de HTTP + el **código de estado** + un mensaje.
2. **Cabeceras (headers):** metadatos de la respuesta.
3. **Cuerpo (body):** la representación del recurso (casi siempre JSON).

```http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /v1/libros/42

{
  "id": 42,
  "titulo": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "anio": 1967
}
```

- `201 Created` indica que **se creó** el recurso.
- `Content-Type: application/json` dice que el cuerpo **está en JSON**.
- `Location` indica **dónde quedó** el recurso nuevo.
- El **body** es el recurso ya guardado, ahora **con su `id`** asignado por el servidor.

Compara la petición con la respuesta: son **la misma anatomía**, una de ida y otra de vuelta.

```text
  PETICIÓN (lo que envías)          RESPUESTA (lo que recibes)
  ┌───────────────────────┐         ┌───────────────────────┐
  │ 1. Método             │         │ 1. Línea de estado     │
  │ 2. URL                │         │    (HTTP 201 Created)  │
  │ 3. Headers            │         │ 2. Headers             │
  │ 4. Body (si aplica)   │         │ 3. Body (en JSON)      │
  └───────────────────────┘         └───────────────────────┘
```

> **Idea clave:** la **primera línea** de la respuesta te dice, de un vistazo, **si salió bien o mal**. Aprender a leer los códigos de estado es la mitad del trabajo con APIs.

## Códigos de estado HTTP

El **código de estado** es un número de **3 cifras** en la respuesta. Su **primera cifra** te dice el tipo general:

| Familia | Significado | En una palabra |
| --- | --- | --- |
| **1xx** | Informativo | "Esperá…" |
| **2xx** | Éxito | "Salió bien" |
| **3xx** | Redirección | "Está en otro lado" |
| **4xx** | Error **del cliente** | "Tú te equivocaste" |
| **5xx** | Error **del servidor** | "El servidor falló" |

```text
   2xx  ──▶  éxito            "salió bien"
   3xx  ──▶  redirección      "está en otro lado"
   4xx  ──▶  error del CLIENTE   "tú te equivocaste"
   5xx  ──▶  error del SERVIDOR  "falló el otro lado"
```

**Truco para recordar:** si empieza con **4**, el error es **tuyo** (enviaste algo mal); si empieza con **5**, el error es **del servidor** (no es tu culpa).

Estos son los que más vas a ver en el día a día:

| Código | Nombre | Cuándo aparece |
| --- | --- | --- |
| **200** | OK | Todo salió bien (respuesta normal). |
| **201** | Created | Se **creó** un recurso (respuesta típica de un `POST`). |
| **204** | No Content | Todo bien, **pero no hay cuerpo** (típico de un `DELETE`). |
| **301** | Moved Permanently | El recurso se movió a otra URL de forma permanente. |
| **400** | Bad Request | La petición está mal formada. |
| **401** | Unauthorized | **No estás autenticado** (falta o es inválido el token). |
| **403** | Forbidden | Estás autenticado, **pero no tienes permiso**. |
| **404** | Not Found | El recurso **no existe**. |
| **405** | Method Not Allowed | El método no se permite en esa URL. |
| **409** | Conflict | Choque con el estado actual (por ejemplo, ya existe). |
| **422** | Unprocessable Entity | Los datos llegaron bien, pero **no pasan la validación**. |
| **429** | Too Many Requests | Enviaste demasiadas peticiones (te bloquearon temporalmente). |
| **500** | Internal Server Error | Falló el servidor. |
| **502** | Bad Gateway | Un servidor intermedio no recibió buena respuesta del de atrás. |
| **503** | Service Unavailable | El servicio está caído o sobrecargado. |

> **Idea clave:** no confundas **401** con **403**. El **401** es "no sé quién eres" (falta identificarse). El **403** es "sé quién eres, pero **no puedes** hacer esto".

## Postman: probar una API REST sin escribir código

Ya sabes *qué* es REST. Ahora, ¿cómo lo pruebas? **Postman** es una aplicación que te permite **enviar peticiones HTTP y ver las respuestas** sin programar. Es, para quien empieza, la mejor forma de "tocar" una API y entenderla.

**Analogía:** si REST es el **menú** de un restaurante, Postman es **el cliente que pide y recibe el plato**. No necesitas saber cocinar (escribir código); solo pides y observas qué te llega.

### Cómo se ve la interfaz

La pantalla de Postman está dividida en dos zonas que se corresponden exactamente con lo que vimos arriba:

| Zona | Qué contiene |
| --- | --- |
| **Petición (arriba)** | Selector de **método**, campo de **URL**, y pestañas **Params, Headers, Body, Authorization**. |
| **Respuesta (abajo)** | **Código de estado**, **tiempo**, **tamaño**, y el **cuerpo** (con vistas *Pretty* y *Raw*) y las **cabeceras** de la respuesta. |

Verás que la petición es literalmente la anatomía que estudiaste:

- La pestaña **Params** arma los *query params* (`?genero=novela`).
- La pestaña **Headers** arma las *cabeceras* (`Content-Type`, `Authorization`…).
- La pestaña **Body** es donde escribes el *cuerpo* (para `POST`, `PUT` o `PATCH`).

### Tu primera petición, paso a paso

Imagina que quieres explorar la API de una biblioteca en `https://api.biblioteca.com/v1`.

**Paso 1 — Leer una lista (`GET`)**

1. Elige el método **GET**.
2. Escribe la URL: `https://api.biblioteca.com/v1/libros`
3. Pulsa **Send**.

Abajo verás `200 OK` y, en el cuerpo, la **lista de libros** en JSON.

**Paso 2 — Leer un recurso concreto (`GET` con *path param*)**

Cambia la URL a `https://api.biblioteca.com/v1/libros/42` y envía. Recibirás `200 OK` con **un solo libro**.

Ahora prueba una que no existe: `https://api.biblioteca.com/v1/libros/999999`. La respuesta será **`404 Not Found`**. ¡Acabas de comprobar un código de estado por ti mismo!

**Paso 3 — Crear un recurso (`POST`)**

1. Cambia el método a **POST** y la URL a `https://api.biblioteca.com/v1/libros`.
2. Ve a la pestaña **Body** → elige **raw** → a la derecha selecciona **JSON**.
3. Escribe el cuerpo:

```json
{
  "titulo": "Rayuela",
  "autor": "Julio Cortázar",
  "anio": 1963
}
```

4. Pulsa **Send**. Si todo salió bien, verás **`201 Created`** y el recurso nuevo con su `id`.

**Paso 4 — Autenticación**

Si la API exige identificarte, ve a la pestaña **Authorization**, elige **Bearer Token** y pega tu token. Postman lo enviará solo, en la cabecera `Authorization`.

**Paso 5 — Guardar y reutilizar**

Guarda la petición en una **colección** (una carpeta dentro de Postman) para volver a usarla. También puedes crear **variables de entorno**, como `{{base_url}}`, y escribir la URL así: `{{base_url}}/libros`. Así cambias la dirección de toda tu colección en un solo lugar.

> **Idea clave:** Postman no "hace magia": **arma la petición HTTP por ti y te muestra la respuesta tal cual llegó**. Todo lo que ves en pantalla corresponde a método, URL, cabeceras y cuerpo.

## Cosas que conviene tener en cuenta desde el inicio

Estas son las recomendaciones que te van a ahorrar dolores de cabeza cuando empieces a usar (y a escribir) APIs REST.

- **Nombra los recursos con sustantivos en plural.** `/libros`, no `/getLibros` ni `/obtenerLibro`. La acción la expresa el **método**, no la URL.
- **No mezcles la acción en la URL.** Mal: `POST /libros/crear`. Bien: `POST /libros`.
- **Anida relaciones, pero con moderación.** `/autores/7/libros` (los libros del autor 7) está bien; anidar cinco niveles ya es confuso.
- **Versiona tu API.** Empezar con `/v1` te permite cambiarla en el futuro sin romper a quienes ya la usan.
- **Usa JSON y avísalo.** Manda `Content-Type: application/json` y espera respuestas con ese mismo formato.
- **Usa siempre HTTPS.** Nunca mandes datos (y menos credenciales) por HTTP sin cifrar.
- **Respeta la idempotencia.** Recuerda: `GET`, `PUT` y `DELETE` se pueden repetir sin problema; `POST` **no** (crea cada vez).
- **Distingue `PUT` de `PATCH`.** `PUT` **reemplaza el recurso completo**; `PATCH` **cambia solo lo que envías**.
- **Usa el código correcto.** Si algo falla, devuelve un `4xx` o `5xx`. No respondas `200 OK` con un mensaje de error dentro: eso confunde a todo el mundo.
- **Pagina las listas largas.** En vez de devolver 100.000 libros, ofrece `?pagina=1&limite=20`.
- **Nunca pongas secretos en la URL.** Los tokens y contraseñas viajan en cabeceras, no en la dirección (quedan en registros e historiales).

> **Idea clave:** una API bien diseñada se **adivina**. Si entiendes la convención (`/v1/libros/42` + método), puedes usarla casi sin leer el manual. Esa previsibilidad es el verdadero valor de REST.

## Chuleta: método, acción y respuesta

| Método | Acción (CRUD) | Ejemplo | Respuesta típica de éxito |
| --- | --- | --- | --- |
| **GET** | Leer | `GET /v1/libros` | **200 OK** |
| **POST** | Crear | `POST /v1/libros` | **201 Created** |
| **PUT** | Reemplazar | `PUT /v1/libros/42` | **200 OK** o **204 No Content** |
| **PATCH** | Modificar en parte | `PATCH /v1/libros/42` | **200 OK** |
| **DELETE** | Eliminar | `DELETE /v1/libros/42` | **204 No Content** |

## Glosario mínimo

- **API:** acuerdo que define cómo un programa pide y recibe datos de otro.
- **REST:** estilo de diseño de APIs basado en **recursos**, URLs claras y métodos HTTP.
- **Recurso:** una "cosa" del sistema (un libro, un usuario) identificada por una URL.
- **Endpoint:** la URL concreta a la que envías una petición.
- **Método HTTP:** la operación (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- **JSON:** formato de texto, con pares clave–valor, para enviar y recibir datos.
- **Header (cabecera):** metadato de la petición o de la respuesta.
- **Body (cuerpo):** los datos que envías o recibes.
- **Query param:** filtro u opción en la URL, tras `?`.
- **Path param:** parte de la URL que identifica un recurso concreto (`/libros/42`).
- **Código de estado:** número (200, 404, 500…) que resume el resultado.
- **Idempotente:** que repetir la misma petición no cambia el resultado.
- **Stateless:** que el servidor no recuerda peticiones anteriores.
- **Bearer token:** credencial que se envía en la cabecera `Authorization`.

## Ejercicios para comprobar lo aprendido

Resolvé cada pregunta eligiendo **una sola opción** (A, B o C). Si acertás, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> Quieres <strong>crear</strong> un libro nuevo en una API REST. ¿Qué método usas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">GET</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">POST</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">DELETE</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Crear un recurso nuevo es <strong>POST</strong>, y la respuesta exitosa típica es <strong>201 Created</strong>. <strong>GET</strong> solo lee y <strong>DELETE</strong> elimina.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> Ante una petición, el servidor responde <strong>404</strong>. ¿Qué significa?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">El servidor falló internamente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">No estás autenticado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">El recurso solicitado no existe.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>404 Not Found</strong> significa que el recurso pedido no existe. Un fallo del servidor sería <strong>5xx</strong> y la falta de autenticación, <strong>401</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Cuál es la diferencia entre <strong>PUT</strong> y <strong>PATCH</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">PUT reemplaza el recurso completo; PATCH modifica solo los campos que envías.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">PUT crea y PATCH elimina.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Son exactamente lo mismo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>PUT</strong> es un reemplazo <em>total</em> (lo que no envías, se pierde), mientras que <strong>PATCH</strong> cambia <em>solo</em> lo que incluyes: por eso sirve para ediciones parciales.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> ¿Qué método <strong>NO</strong> es idempotente (repetirlo puede crear un recurso nuevo cada vez)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">GET</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">POST</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">DELETE</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Enviar el <em>mismo</em> <strong>POST</strong> dos veces suele crear <em>dos</em> recursos. <strong>GET</strong> y <strong>DELETE</strong> son idempotentes: repetirlos no cambia el resultado final.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> En una petición, ¿dónde viaja habitualmente el <strong>token de autenticación</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">En el cuerpo (body) de la petición.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">En una cabecera, típicamente <strong>Authorization</strong>.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">En la URL, como parte del path.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El token va en la cabecera <strong>Authorization</strong> (por ejemplo, <strong>Authorization: Bearer &lt;token&gt;</strong>). Ponerlo en la URL es una mala práctica, porque queda registrado en historiales y registros.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> Recibes <strong>403 Forbidden</strong>. ¿Cuál es la interpretación correcta?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Falta identificarse: el servidor no sabe quién eres.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">El servidor te reconoce, pero no tienes permiso para esa acción.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El servidor falló internamente.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>403</strong> es "sé quién eres, pero <em>no puedes</em>". La opción A describe <strong>401 Unauthorized</strong> (falta o es inválido el token), y la opción C sería un <strong>5xx</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> En Postman, para enviar datos en un <strong>POST</strong>, ¿en qué pestaña escribes el JSON?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Params</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Headers</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Body (en modo raw → JSON)</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los datos que <em>envías</em> van en <strong>Body</strong> (raw → JSON). <strong>Params</strong> arma los <em>query params</em> de la URL y <strong>Headers</strong> las cabeceras como <strong>Content-Type</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿Cuál de estas URLs respeta mejor el estilo REST para <strong>listar</strong> los libros?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">GET /obtenerLibros</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">GET /v1/libros</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">GET /libros/listar/todos</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> En REST el recurso es un <em>sustantivo en plural</em> (<strong>/libros</strong>) y la acción la da el <em>método</em> (<strong>GET</strong>). Poner el verbo en la URL (<strong>/obtenerLibros</strong>) o acciones extra (<strong>/listar/todos</strong>) rompe la convención.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> Un <strong>POST</strong> que crea un recurso con éxito, ¿qué código suele devolver?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">200 OK</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">201 Created</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">204 No Content</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Cuando un <strong>POST</strong> crea un recurso, la respuesta típica es <strong>201 Created</strong>, a menudo con la cabecera <strong>Location</strong> que indica dónde quedó. <strong>200</strong> es la respuesta normal y <strong>204</strong> significa éxito sin cuerpo.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> Un <strong>DELETE</strong> se ejecuta con éxito y no hay nada que devolver. ¿Qué código es el más adecuado?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">201 Created</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">404 Not Found</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">204 No Content</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>204 No Content</strong> significa "todo salió bien, pero no hay cuerpo que devolver", típico de un <strong>DELETE</strong> exitoso. <strong>201</strong> es para creaciones y <strong>404</strong> indicaría que el recurso ni siquiera existía.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> ¿Cuál es la diferencia entre las cabeceras <strong>Content-Type</strong> y <strong>Accept</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Content-Type dice en qué formato envías el cuerpo; Accept, en qué formato quieres la respuesta.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Son sinónimos: cualquiera de las dos sirve para lo mismo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Content-Type es para autenticarse y Accept para paginar.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>Content-Type</strong> describe <em>lo que envías</em> (<strong>application/json</strong>); <strong>Accept</strong> describe <em>lo que esperas recibir</em>. Son dos cosas distintas y conviene no confundirlas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> En la URL <strong>https://api.biblioteca.com/v1/libros/42</strong>, ¿qué es el <strong>42</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un query param.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Un path param que identifica un recurso concreto.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La versión de la API.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>42</strong> es un <em>path param</em>: viaja dentro de la ruta e identifica <em>un</em> libro concreto. La versión es <strong>/v1</strong> y los <em>query params</em> aparecen después del signo de interrogación.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> Para <strong>filtrar, ordenar o paginar</strong> una lista, ¿qué se usa normalmente?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Los path params, dentro de la ruta.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Los query params, después del signo de interrogación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El método DELETE.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los <em>query params</em> (tras <strong>?</strong>), como <strong>?genero=novela&amp;pagina=2</strong>, sirven para filtrar, ordenar y paginar. Los <em>path params</em> identifican <em>un</em> recurso concreto.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> ¿Qué significa que REST sea <strong>sin estado</strong> (stateless)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Que la API no puede guardar datos en la base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que cada petición es independiente y el servidor no recuerda la anterior.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Que el servidor debe recordar al usuario entre peticiones.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> En REST cada petición trae <em>todo</em> lo necesario (por ejemplo, el token). El servidor <em>no</em> conserva el contexto de la petición anterior: eso es ser <em>stateless</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> ¿Para qué sirve incluir una versión como <strong>/v1</strong> en la URL?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para indicar el número de usuarios que usan la API.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para poder cambiar la API en el futuro sin romper a quienes ya la usan.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para cifrar los datos que viajan.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Versionar (<strong>/v1</strong>, <strong>/v2</strong>) permite <em>evolucionar</em> la API sin romper a los clientes que siguen usando la versión anterior.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> ¿Qué hace el método <strong>OPTIONS</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Elimina un recurso.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Crea un recurso con opciones adicionales.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Pregunta qué se permite hacer sobre un recurso (se usa mucho en CORS).</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>OPTIONS</strong> pregunta al servidor <em>qué operaciones</em> permite sobre un recurso. Es clave en <strong>CORS</strong>, cuando el navegador consulta antes de una petición "de verdad".</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> ¿En qué se diferencia <strong>HEAD</strong> de <strong>GET</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">HEAD devuelve solo las cabeceras, sin el cuerpo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">HEAD modifica el recurso; GET solo lo lee.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Son exactamente iguales.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>HEAD</strong> es como <strong>GET</strong>, pero devuelve <em>solo las cabeceras</em>, sin cuerpo. Sirve para comprobar si un recurso existe o su tamaño sin descargarlo entero.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> En Postman, ¿para qué sirven las variables de entorno como <strong>&#123;&#123;base_url&#125;&#125;</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para enviar el token de forma cifrada automáticamente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Para convertir la respuesta a JSON.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Para reutilizar valores (como la dirección base) y cambiarlos en un solo lugar.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con <strong>&#123;&#123;base_url&#125;&#125;</strong> escribes la URL como <strong>&#123;&#123;base_url&#125;&#125;/libros</strong> y cambias la dirección de <em>toda</em> la colección en un solo sitio: por ejemplo, al pasar de desarrollo a producción.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> ¿Por qué es una mala práctica poner el token en la <strong>URL</strong> (por ejemplo, <strong>?token=abc123</strong>)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Porque la URL no admite texto, solo números.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Porque queda registrado en historiales y registros, y el token podría filtrarse.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque hace la petición más lenta.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Lo que va en la URL queda en historiales, registros y <em>logs</em>. Los secretos (tokens, contraseñas) viajan en <strong>cabeceras</strong>, nunca en la dirección. Además, conviene usar siempre <strong>HTTPS</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> Recibes un <strong>500 Internal Server Error</strong>. ¿De quién es el problema?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Del cliente: enviaste mal la petición.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Del servidor: la petición llegó bien, pero algo falló del otro lado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Del cliente: el recurso no existe.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los <strong>5xx</strong> son errores <em>del servidor</em> (no es culpa tuya); los <strong>4xx</strong> son errores <em>del cliente</em> (algo enviaste mal). <strong>500</strong> es un fallo interno del servidor.</p>
</div>

## Para seguir estudiando

Ya tienes las bases para **leer y probar** cualquier API REST. El siguiente paso natural es pasar de *usar* APIs a *construir* las tuyas:

- **Backend y APIs:** crear tu propia API (endpoints, validaciones y autenticación).
- **Bases de datos:** de dónde saca los datos tu API y cómo se modelan.
- **Pruebas y calidad:** automatizar en Postman lo que hoy haces a mano, para que tu API no se rompa al cambiar.

> **Recordatorio final:** no te preocupes por memorizar los códigos ni los métodos. Preocúpate por entender **la anatomía** —qué recurso, con qué método, con qué cabeceras y qué cuerpo—, porque **todas las APIs REST se leen igual**. Con esa idea, cada API nueva te resultará familiar.
