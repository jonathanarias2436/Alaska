---
titulo: "Fundamentos del desarrollo web para 2026: el mapa completo, fase por fase"
descripcion: "Guía de entrada para quien empieza en aplicaciones web: herramientas y conceptos clave de cada fase del ciclo de vida del software, con analogías, ejemplos y ejercicios."
area: "desarrollo-web"
categoria: "fundamentos"
fecha: 2026-12-13
orden: 1
nivel: "principiante"
etiquetas: ["fundamentos", "arquitectura", "bases de datos", "devops", "docker", "cloud"]
destacada: true
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Está pensada como un primer capítulo de libro. No hace falta memorizar nada: la meta es que entiendas el <strong>mapa completo</strong>. Leé las ideas cortas, quedate con las analogías y recién al final resolvé los ejercicios para comprobar qué quedó.</p>
</div>

Vas a empezar en el mundo de las aplicaciones web y hay decenas de nombres que aparecen a la vez: React, Docker, AWS, PostgreSQL, CI/CD, hexagonal… Es normal sentir que es demasiado. La buena noticia es que **todo eso pertenece a un mismo recorrido ordenado**: el ciclo de vida del desarrollo de software.

## La idea central: hacer software es como construir una casa

Imagina que quieres construir una casa. No empiezas comprando ladrillos: primero piensas **quién va a vivir ahí y qué necesita**. Luego dibujas **planos**. Después **construyes**. Instalas **agua, luz y gas**. Haces **inspecciones**. Y finalmente la **habitas y la mantienes**.

El software funciona igual, y ese recorrido se llama **ciclo de vida del desarrollo de software** (en inglés, *SDLC*). Estas son sus fases, en orden:

| Fase | Pregunta que responde | En una palabra |
| --- | --- | --- |
| 1. Análisis | ¿Qué problema resolvemos y para quién? | **Entender** |
| 2. Diseño | ¿Cómo lo vamos a estructurar? | **Planear** |
| 3. Desarrollo | ¿Qué código escribimos? | **Construir** |
| 4. Datos | ¿Dónde y cómo guardamos la información? | **Almacenar** |
| 5. Pruebas | ¿Funciona y resiste errores? | **Verificar** |
| 6. DevOps | ¿Cómo lo entregamos sin drama? | **Automatizar** |
| 7. Cloud | ¿Dónde vive la aplicación en internet? | **Publicar** |

> **Idea clave:** las herramientas cambian cada año; las **fases no**. Si entiendes en qué fase está cada cosa, dejas de sentir que estudias "mil temas sueltos" y empiezas a estudiar **un solo proceso**.

Recorramos cada fase.

## Fase 1 — Análisis: entender antes de escribir código

Aquí no se escribe código. Se conversa, se pregunta y se anota. El objetivo es responder: **¿qué debe hacer la aplicación y para quién?**

En un proyecto real esto se llama *levantamiento de requisitos*. Un requisito es una necesidad concreta:

- "El usuario debe poder **registrarse** con email y contraseña."
- "Un **administrador** debe poder desactivar cuentas."
- "La **lista de productos** no debe tardar más de 2 segundos."

**Analogía:** es la conversación con el arquitecto antes de construir. Si no defines cuántos cuartos necesitas, construirás algo que no encaja con tu vida.

> **Idea clave:** un error detectado en esta fase cuesta minutos; el mismo error detectado en producción cuesta semanas. **Pensar primero siempre es más barato que arreglar después.**

Herramientas típicas de esta fase (nombres que verás): tableros como **Jira** o **Trello** para organizar el trabajo, y documentos de requisitos o *historias de usuario*.

## Fase 2 — Diseño y arquitectura

Es la fase de los planos. Aquí se decide **cómo se organiza internamente** la aplicación. Esta es, probablemente, la parte que más te va a servir entender desde el inicio.

### ¿Qué es una arquitectura?

La **arquitectura** es la forma en que divides tu aplicación en piezas y cómo las conectas. No se trata de un dibujo decorativo: define qué tan fácil será **cambiar, probar y crecer** en el futuro.

**Analogía:** la arquitectura de una casa decide si la cocina está al lado del comedor o a dos pisos de distancia. En software, la "distancia entre piezas" se traduce en **cuánto trabajo cuesta hacer un cambio**.

### Arquitectura en capas

La forma más clásica y simple: separar el código en capas con responsabilidades claras.

1. **Presentación (UI):** lo que ve el usuario.
2. **Lógica de negocio:** las reglas ("un pedido no se envía si no está pagado").
3. **Acceso a datos:** el código que habla con la base de datos.

La regla de oro: **una capa solo habla con la de al lado**. La interfaz no escribe SQL directamente.

### Arquitectura hexagonal (puertos y adaptadores)

Esta es una de las más usadas hoy. La idea es proteger el **centro** de tu aplicación (la lógica de negocio) del **mundo exterior** (bases de datos, APIs, interfaces).

Dibújalo así: un **hexágono** en el centro contiene tus reglas de negocio. En cada lado hay **puertos** (enchufes) que describen *qué* necesita la aplicación, sin decir *quién* lo provee. Y los **adaptadores** son cables concretos que se enchufan a esos puertos.

- Un **puerto** podría decir: "necesito guardar un cliente".
- Un **adaptador** puede ser "guardar en PostgreSQL hoy" y mañana "guardar en una API externa", **sin tocar el centro**.

**Analogía:** la casa (el centro) tiene **enchufes estándar** (puertos). Hoy te llega electricidad de una empresa y mañana de otra (adaptadores): solo cambias el cable, no la instalación de la casa.

> **Idea clave:** la arquitectura hexagonal logra que la **tecnología sea un detalle reemplazable**, y que tu lógica de negocio sea lo único importante y estable.

### Monolito y microservicios

- **Monolito:** una sola aplicación grande que contiene todo. Como un restaurante con **una única cocina** que prepara todos los platos. Es más fácil de empezar.
- **Microservicios:** muchas aplicaciones pequeñas e independientes que se comunican entre sí. Como un **food court**: cada local hace una cosa y la hace bien, pero coordinarlos es más complejo.

**Consejo de entrada:** casi siempre se empieza con un **monolito bien organizado**. Los microservicios resuelven problemas de escala y equipos grandes; aplicarlos demasiado pronto crea más problemas de los que resuelve.

### MVC: el patrón de las interfaces

**MVC** (*Modelo – Vista – Controlador*) es un patrón clásico para organizar interfaces:

- **Modelo:** los datos y sus reglas.
- **Vista:** lo que se muestra.
- **Controlador:** recibe la acción del usuario y coordina modelo y vista.

**Analogía:** en un restaurante, el **menú** es la vista, la **cocina** es el modelo y el **mesero** es el controlador que lleva y trae.

## Fase 3 — Desarrollo: construir la aplicación

Ahora sí, se escribe código. En una aplicación web moderna casi siempre hay dos grandes mitades.

### Frontend, backend y la API que los conecta

- **Frontend:** lo que ocurre en el navegador del usuario (lo que ve y toca). Lenguajes y herramientas: **HTML, CSS y JavaScript**, y frameworks como **React, Vue, Angular** o **Svelte**.
- **Backend:** lo que ocurre en el servidor (reglas, seguridad, datos). Lenguajes y frameworks: **JavaScript/Node.js**, **Python**, **Java**, **C#**, **Go**.
- **API:** el puente entre ambos. Es un "contrato" de preguntas y respuestas.

**Analogía de la API:** el **mesero** de un restaurante. Tú (frontend) no entras a la cocina (backend): pides un plato con un nombre conocido, y el mesero te lo trae. La API es ese menú acordado.

### REST y GraphQL en una frase

- **REST:** la API se organiza en **recursos** con direcciones claras, por ejemplo `GET /productos/42`. Es el estilo más común.
- **GraphQL:** el cliente pide **exactamente los campos que necesita** en una sola consulta, en lugar de recibir todo un objeto.

### Git: el control de versiones

**Git** guarda el historial de tu código. Es el "control de cambios" de la carpeta de trabajo: puedes guardar versiones (cada guardado es un *commit*), volver atrás y trabajar en paralelo con ramas (*branches*).

> **Idea clave:** si solo te llevas **una** herramienta de esta entrada, que sea **Git**. Es la que vas a usar todos los días, en casi cualquier equipo del mundo.

Ejemplo típico de uso en la terminal:

```bash
git status                 # ¿qué cambió?
git add .                  # preparar los cambios
git commit -m "Agrega login"   # guardar el punto de control
git push                   # subir al repositorio remoto
```

## Fase 4 — Datos: dónde vive la información

Toda aplicación necesita recordar cosas: usuarios, pedidos, mensajes. Eso se guarda en una **base de datos**. Hay dos grandes familias.

### Bases de datos relacionales (SQL)

Guardan la información en **tablas** con filas y columnas, como planillas conectadas entre sí.

- Se consultan con un lenguaje llamado **SQL**.
- Brillan cuando los datos están **bien estructurados** y las relaciones importan (un cliente tiene pedidos; un pedido tiene productos).
- Ejemplos: **PostgreSQL**, **MySQL**, **SQL Server**, **Oracle**, **SQLite**.

**Analogía:** una **biblioteca con fichas indexadas**. Cada ficha apunta a otras, y siempre sabes que la información está completa y consistente.

```sql
SELECT nombre, email
FROM usuarios
WHERE pais = 'Chile'
ORDER BY nombre;
```

### Bases de datos no relacionales (NoSQL)

No usan tablas rígidas. Guardan los datos en formatos más flexibles según su tipo:

- **Documentales:** guardan "documentos" parecidos a JSON. Ejemplos: **MongoDB**, **Firestore**.
- **Clave-valor:** un diccionario gigante y rápido. Ejemplo: **Redis**.
- **Columnares:** pensadas para enormes volúmenes. Ejemplo: **Cassandra**.
- **De grafos:** para relaciones complejas. Ejemplo: **Neo4j**.

**Analogía:** **cajas etiquetadas** en un depósito. Cada caja puede tener cosas distintas y cambiar de forma, así que son muy flexibles, pero nadie garantiza automáticamente la consistencia como en la biblioteca.

### ¿Cuál elijo?

| Pregunta | Relacional | No relacional |
| --- | --- | --- |
| ¿Datos muy estructurados y relacionados? | Sí | — |
| ¿Formas que cambian todo el tiempo? | — | Sí |
| ¿Necesito velocidad extrema en caché? | — | Sí (clave-valor) |
| ¿Prioridad máxima en consistencia? | Sí | — |

> **Idea clave:** no hay una "mejor". Hay una **más adecuada** al tipo de datos. Muchos proyectos **usan las dos**: PostgreSQL para lo importante y Redis para acelerar.

## Fase 5 — Pruebas: la red de seguridad

**Probar** es verificar que el código hace lo que debe, incluso cuando algo sale mal. Es lo que te permite cambiar cosas sin miedo.

Tres niveles fáciles de recordar:

1. **Prueba unitaria:** verifica una pieza pequeña (una función). Rápida y barata.
2. **Prueba de integración:** verifica que varias piezas funcionen juntas (por ejemplo, el código y la base de datos).
3. **Prueba de extremo a extremo (E2E):** simula un usuario real haciendo clic en la pantalla. Lenta, pero muy realista.

**Analogía:** las **inspecciones de obra**. Miras cada caño por separado (unitaria), luego que la instalación completa no pierda (integración) y, al final, abres la canilla y compruebas que sale agua (E2E).

> **Idea clave:** las pruebas no son un lujo de empresas grandes. Son tu **red de seguridad** para avanzar rápido sin romper lo que ya funcionaba.

## Fase 6 — DevOps: entregar software sin drama

### ¿Qué significa DevOps?

**DevOps** es una cultura que junta a quien **desarrolla** el software (Dev) con quien lo **opera** en producción (Ops). La meta es que publicar una mejora sea un proceso **rápido, repetible y automático**, y no un evento heroico y estresante.

**Analogía:** una cocina de restaurante donde quien cocina y quien sirve **hablan el mismo idioma**, tienen un orden claro y no se pisan entre sí.

### Integración y entrega continua (CI/CD)

- **CI (*Integración Continua*):** cada vez que alguien sube código a Git, un robot **construye y prueba** el proyecto automáticamente.
- **CD (*Entrega/Despliegue Continuo*):** si todo pasa, ese mismo robot **publica** la nueva versión, sin pasos manuales.

Herramientas típicas: **GitHub Actions**, **GitLab CI**, **Jenkins**, **Azure DevOps**.

> **Idea clave:** el robot no se cansa ni se olvida de un paso. La **automatización** es lo que convierte "publicar" en algo cotidiano y seguro.

### Docker: empaquetar la aplicación

**Docker** empaqueta tu aplicación **con todo lo que necesita** (código, librerías, versiones) en una unidad llamada **imagen**. Cuando esa imagen se ejecuta, tenemos un **contenedor**.

**Analogía:** Docker es una **fiambrera (tupperware)** que ya trae el almuerzo completo y listo. No importa en qué heladera la pongas (tu computadora, la de un compañero o un servidor en la nube): se va a ver y comportar **exactamente igual**.

Este es el problema que resuelve, muy conocido por todo el que empieza: *"en mi máquina funcionaba"*. Con Docker, el entorno deja de ser una excusa.

```dockerfile
# Un Dockerfile es la receta de la fiambrera.
FROM node:22-alpine          # base: una versión de Node ya empaquetada
WORKDIR /app                 # dónde trabajará la app dentro del contenedor
COPY . .                     # copiar tu código
RUN npm install              # instalar dependencias
CMD ["npm", "start"]         # cómo arrancar la aplicación
```

### Contenedor vs máquina virtual

Aquí hay una confusión muy común. Vamos con la analogía:

- Una **máquina virtual (VM)** es como una **casa independiente**: tiene su propio terreno y sus propias cañerías. Muy aislada, pero pesada (arranca en minutos y ocupa mucho).
- Un **contenedor** es como un **departamento** en un edificio: comparte la estructura y los servicios comunes, así que es **ligero** y arranca en segundos.

| Característica | Máquina virtual | Contenedor |
| --- | --- | --- |
| Peso | Alto (incluye sistema operativo completo) | Bajo (comparte el núcleo del sistema) |
| Arranque | Minutos | Segundos |
| Aislamiento | Muy fuerte | Fuerte |
| Uso típico | Sistemas enteros | Aplicaciones empaquetadas |

## Fase 7 — Cloud: dónde vive la aplicación

**Computación en la nube** es alquilar computadoras de otras personas en vez de comprar y mantener las tuyas.

**Analogía:** en lugar de tener tu propio **grupo electrógeno** en casa, te conectas a la **red eléctrica**: pagas por lo que consumes y alguien más se ocupa del mantenimiento.

### Los tres modelos de servicio

- **IaaS (*Infraestructura como Servicio*):** te alquilan la máquina "cruda" y tú instalas todo. Máxima libertad, máxima responsabilidad.
- **PaaS (*Plataforma como Servicio*):** te alquilan la plataforma lista; tú solo subes tu aplicación.
- **SaaS (*Software como Servicio*):** usas un software terminado (por ejemplo, tu correo web).

**Analogía de la pizza:** IaaS es comprar los ingredientes y la masa; PaaS es la masa ya lista, tú pones los toppings; SaaS es que te la traigan a la mesa.

### Desplegar contenedores en la nube

Este es el punto que cierra todo lo anterior: si tu aplicación ya está **empaquetada en un contenedor con Docker**, para publicarla en internet necesitas básicamente dos servicios en cualquier nube:

1. Un **registro de contenedores:** un "almacén" donde subes tus imágenes.
2. Un **orquestador / servicio de ejecución:** el que descarga la imagen y la mantiene corriendo, escalando y reiniciando si falla.

Los dos proveedores más usados son **AWS** y **Azure**. Veamos los nombres concretos.

### Ejemplos en AWS

- **ECR (*Elastic Container Registry*):** el almacén de tus imágenes Docker.
- **ECS (*Elastic Container Service*):** servicio simple para ejecutar contenedores.
- **Fargate:** modo "sin servidores" para ECS o EKS; tú no administras las máquinas.
- **EKS (*Elastic Kubernetes Service*):** Kubernetes administrado por AWS, para orquestación avanzada.
- **S3:** almacenamiento de archivos (imágenes, videos, respaldos).
- **RDS:** bases de datos relacionales gestionadas (PostgreSQL, MySQL, etc.).

### Ejemplos en Azure

- **ACR (*Azure Container Registry*):** el almacén de imágenes (el equivalente a ECR).
- **ACI (*Azure Container Instances*):** contenedores simples y rápidos, sin administrar servidores.
- **AKS (*Azure Kubernetes Service*):** Kubernetes administrado (el equivalente a EKS).
- **Azure Container Apps:** servicio pensado para contenedores con escalado automático.
- **Blob Storage:** almacenamiento de archivos (el equivalente a S3).
- **Azure SQL Database:** base de datos relacional gestionada.

### Tabla comparativa

| Necesidad | AWS | Azure |
| --- | --- | --- |
| Guardar imágenes Docker | ECR | ACR |
| Ejecutar contenedores (simple) | ECS / Fargate | ACI / Container Apps |
| Kubernetes administrado | EKS | AKS |
| Archivos y respaldos | S3 | Blob Storage |
| Base de datos relacional | RDS | Azure SQL Database |

> **Idea clave:** cambian los nombres, **cambia poco el concepto**. Si entiendes "registro + orquestador", entiendes el despliegue de contenedores en cualquier nube.

## El mapa completo: resumen de bolsillo

- **Análisis:** entender el problema y para quién.
- **Diseño:** arquitectura en capas, **hexagonal** (puertos y adaptadores), monolito o microservicios, MVC.
- **Desarrollo:** frontend + backend comunicados por una **API** (REST o GraphQL), versionado con **Git**.
- **Datos:** **relacionales (SQL)** cuando importa la estructura y la consistencia; **no relacionales (NoSQL)** cuando importa la flexibilidad o la velocidad.
- **Pruebas:** unitarias, de integración y de extremo a extremo.
- **DevOps:** automatización con **CI/CD** y empaquetado con **Docker** (contenedores).
- **Cloud:** publicar contenedores usando un **registro de imágenes** (ECR / ACR) y un **servicio de ejecución** (ECS, EKS, ACI, AKS).

## Glosario mínimo

- **SDLC:** ciclo de vida del desarrollo de software.
- **API:** contrato de comunicación entre programas; el "mesero" entre frontend y backend.
- **Frontend / Backend:** lo que corre en el navegador / lo que corre en el servidor.
- **Arquitectura hexagonal:** organizar el código para que la lógica de negocio no dependa de la tecnología.
- **SQL / NoSQL:** familias de bases de datos relacionales / no relacionales.
- **CI/CD:** integración y entrega continuas; automatizar construcción, pruebas y publicación.
- **Docker:** herramienta que empaqueta aplicaciones en contenedores.
- **Contenedor:** unidad ligera que incluye la aplicación y sus dependencias.
- **Cloud:** alquiler de infraestructura y servicios por internet.
- **Registro de contenedores:** almacén de imágenes (ECR, ACR).

## Ejercicios para comprobar lo aprendido

Resolvé cada pregunta eligiendo **una sola opción** (A, B o C). Si acertás, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> ¿Cuál es el <strong>orden correcto</strong> de las fases del ciclo de vida del software?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Análisis → Diseño → Desarrollo → Datos → Pruebas → DevOps → Cloud</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Diseño → Análisis → Desarrollo → Pruebas → Datos → Cloud → DevOps</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Análisis → Desarrollo → Diseño → Datos → DevOps → Pruebas → Cloud</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Primero se <em>entiende</em> el problema (análisis), luego se <em>planea</em> (diseño), después se <em>construye</em> (desarrollo); se guardan los <em>datos</em>, se <em>verifica</em> (pruebas), se <em>automatiza</em> la entrega (DevOps) y al final se <em>publica</em> (cloud).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> En la arquitectura hexagonal, si mañana cambias la base de datos, ¿qué pasa con la <strong>lógica de negocio</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Hay que reescribir toda la lógica de negocio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Solo se cambia el adaptador que conecta con el puerto; la lógica no se toca.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Se mueve la lógica de negocio dentro de la base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El centro (el dominio) <em>no conoce</em> la base de datos: solo habla con un <em>puerto</em>, y es un <em>adaptador</em> el que se conecta a PostgreSQL. Cambias el adaptador y el dominio queda intacto.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> Debes guardar un carrito de compras <strong>temporal</strong> que se lee y escribe miles de veces por segundo, y la consistencia perfecta no es crítica. ¿Qué eliges?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">PostgreSQL, una base de datos relacional.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Un archivo de Excel compartido.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Redis, una base no relacional de tipo clave-valor.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Redis guarda en memoria, así que es <em>rapidísimo</em> para leer y escribir y no exige esquema rígido: ideal para datos temporales de alta velocidad. PostgreSQL brilla cuando necesitas integridad y relaciones, y una hoja de cálculo no soportaría esa carga.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> ¿Cuál es <strong>más ligero</strong> y arranca en segundos?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">El contenedor, porque comparte el núcleo del sistema operativo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">La máquina virtual, porque está más aislada.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Los dos tardan exactamente lo mismo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con la analogía de la casa: el <em>contenedor</em> es un <em>departamento</em> en un edificio (comparte la estructura base, por eso es ligero); la <em>máquina virtual</em> es una <em>casa independiente</em> con su propio sistema operativo completo, más aislada pero mucho más pesada.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> ¿Qué servicio usarías para <strong>guardar y versionar imágenes Docker en AWS</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Amazon S3</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Amazon ECR (Elastic Container Registry)</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Azure AKS</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>ECR</em> es un <em>registro de contenedores</em>: guarda las imágenes. <em>S3</em> almacena objetos (archivos y respaldos) pero no imágenes de contenedor, y <em>AKS</em> es Kubernetes administrado en Azure, no un registro.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> ¿Cuál describe mejor qué es una <strong>API</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un lenguaje de programación para escribir el backend.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">El servidor físico donde se guardan los datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Un acuerdo que define cómo pedir y recibir datos sin conocer el interior del sistema.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una API es un <em>contrato</em>: se parece al <em>mostrador de una farmacia</em>, donde pides un medicamento por su nombre y lo recibes sin saber cómo está organizada la trastienda. Hay un acuerdo previo y no necesitas conocer el interior.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> ¿Por qué se recomienda <strong>empezar con un monolito</strong> y no con microservicios?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Porque los microservicios no funcionan bien.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Porque un monolito bien organizado es más simple de construir, probar y desplegar al inicio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque el monolito es una tecnología más moderna.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Un monolito bien organizado se construye, prueba y despliega con menos esfuerzo. Los microservicios agregan complejidad (comunicación entre servicios, despliegues múltiples) que solo se justifica cuando el sistema y el equipo crecen: empezar con ellos es "comprar problemas antes de tenerlos".</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿En qué fase <strong>NO</strong> se escribe código, sino que se conversa y se anotan requisitos?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Análisis</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Desarrollo</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Cloud</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> En el <em>análisis</em> no se programa: se entiende el problema y <em>para quién</em> es. Es la fase más barata para equivocarse, porque un error detectado aquí cuesta minutos y en producción cuesta semanas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> ¿Cuál es la <strong>regla de oro</strong> de la arquitectura en capas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Todas las capas pueden hablar con todas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Una capa solo habla con la de al lado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La interfaz escribe el SQL directamente.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Cada capa se comunica solo con su vecina: la <em>presentación</em> habla con la <em>lógica de negocio</em>, y esta con el <em>acceso a datos</em>. Por eso la interfaz nunca escribe SQL por su cuenta.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> En el patrón <strong>MVC</strong>, ¿qué hace el <strong>controlador</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Es lo que se muestra en pantalla.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Recibe la acción del usuario y coordina el modelo y la vista.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Guarda los datos en la base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <em>controlador</em> es el <em>mesero</em>: recibe la acción del usuario y coordina el <em>modelo</em> (los datos y sus reglas) con la <em>vista</em> (lo que se muestra).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> ¿Qué ventaja ofrece <strong>GraphQL</strong> frente a <strong>REST</strong> según esta entrada?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">No necesita servidor.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Reemplaza a la base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">El cliente pide exactamente los campos que necesita en una sola consulta.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con <em>REST</em> suele llegarte el objeto completo; con <em>GraphQL</em> pides <em>solo los campos</em> que necesitas en una única consulta, evitando traer de más.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> ¿Para qué sirve <strong>git commit</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Guardar un punto de control (una versión) en el historial del código.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Publicar la aplicación en la nube.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Compilar y probar el proyecto automáticamente.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Un <em>commit</em> guarda una <em>versión</em> en el historial de Git. Publicar en la nube y construir/probar automáticamente son otras cosas (despliegue y CI/CD).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> ¿Cuándo brillan las bases de datos <strong>relacionales (SQL)</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Cuando los datos están bien estructurados y las relaciones importan.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Cuando las formas de los datos cambian todo el tiempo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Solo cuando hay pocos usuarios.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Lo relacional es como una <em>biblioteca con fichas indexadas</em>: brilla cuando la información está estructurada, las relaciones importan y la <em>consistencia</em> es prioridad.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> ¿Cuál es un ejemplo de base de datos <strong>NoSQL documental</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">PostgreSQL</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">MongoDB</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">SQL Server</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>MongoDB</em> guarda <em>documentos</em> parecidos a JSON. PostgreSQL y SQL Server son relacionales (SQL). <em>Redis</em> también es NoSQL, pero de tipo <em>clave-valor</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> ¿Qué tipo de prueba es la <strong>más rápida y barata</strong> y verifica una pieza pequeña (por ejemplo, una función)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La prueba unitaria.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">La prueba de extremo a extremo (E2E).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La prueba de integración.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <em>unitaria</em> mira una sola pieza, así que es rápida y barata. La de <em>integración</em> comprueba varias piezas juntas y la <em>E2E</em> simula al usuario real: muy realista, pero lenta.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> ¿Qué hace la <strong>Integración Continua (CI)</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Diseña la interfaz de usuario automáticamente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Cada vez que alguien sube código, un robot construye y prueba el proyecto automáticamente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Alquila servidores en la nube.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <em>CI</em> construye y prueba en cada subida a Git; la <em>CD</em> (entrega/despliegue continuo) es la que además <em>publica</em> la nueva versión sin pasos manuales.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> ¿Qué problema resuelve <strong>Docker</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Que el código se escriba más rápido.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que la aplicación se comporte igual en cualquier entorno, evitando el "en mi máquina funcionaba".</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Que ya no haga falta una base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Docker empaqueta la app <em>con todo lo que necesita</em> (la fiambrera lista). No importa en qué "heladera" la pongas: se verá y comportará igual. Así el entorno deja de ser una excusa.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> ¿Qué modelo de servicio en la nube te da <strong>la plataforma lista</strong> para que tú solo subas tu aplicación?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">IaaS (Infraestructura como Servicio)</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">PaaS (Plataforma como Servicio)</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">SaaS (Software como Servicio)</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con la pizza: <em>IaaS</em> te da los ingredientes y la masa (tú montas todo), <em>PaaS</em> te da la masa lista (tú solo subes tu app) y <em>SaaS</em> es que te la traigan a la mesa.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> Para publicar tu contenedor en cualquier nube, ¿qué <strong>dos</strong> piezas necesitas básicamente?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un editor de código y un repositorio Git.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Un registro de imágenes y un servicio de ejecución (orquestador).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Una máquina virtual y un antivirus.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Un <em>registro</em> (donde subes la imagen, como ECR o ACR) y un <em>servicio de ejecución</em> que la descarga y la mantiene corriendo (ECS, EKS, ACI, AKS…). Cambian los nombres, no el concepto.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> Si el mapa de fases te resulta abrumador, ¿cuál es el <strong>hábito</strong> que recomienda esta entrada?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Memorizar el orden de todas las herramientas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Preguntarse siempre "¿en qué fase estoy?".</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Estudiar cada herramienta por separado, sin conectarlas.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Las <em>herramientas cambian cada año; las fases no</em>. Preguntarte "¿en qué fase estoy?" convierte una lista larga de nombres en un conocimiento ordenado y duradero.</p>
</div>

## Para seguir estudiando

Con este mapa claro, el siguiente paso natural es profundizar por bloques. Las categorías de esta misma área te van a permitir ir en orden:

- **Arquitectura y diseño:** hexagonal en detalle, patrones y buenas prácticas.
- **Bases de datos:** modelado, consultas SQL y cuándo usar NoSQL.
- **DevOps y CI/CD:** Docker en profundidad y automatización con GitHub Actions.
- **Cloud y despliegue:** publicar tu primer contenedor en AWS o Azure.

> **Recordatorio final:** no estudies herramientas sueltas. Pregúntate siempre **"¿en qué fase estoy?"**. Ese hábito es lo que convierte una lista larga de nombres en un conocimiento ordenado y duradero.
