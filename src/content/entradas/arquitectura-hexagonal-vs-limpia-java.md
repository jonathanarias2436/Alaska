---
titulo: "Arquitectura Hexagonal vs. Arquitectura Limpia: guía con ejemplos en Java"
descripcion: "Comparación entre la arquitectura hexagonal (puertos y adaptadores) y la arquitectura limpia, con ejemplos de código en Java, principios de código limpio y cómo y cuándo conviene cambiar de tecnología."
area: "desarrollo-web"
categoria: "arquitectura"
fecha: 2026-12-13
orden: 1
nivel: "intermedio"
etiquetas: ["arquitectura", "hexagonal", "arquitectura limpia", "puertos y adaptadores", "Java", "código limpio", "SOLID"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Es un capítulo intermedio: asume que ya sabes programar un poco (idealmente Java) y que conoces qué es una <strong>clase</strong> y una <strong>interfaz</strong>. No hace falta memorizar diagramas. La meta es que entiendas <strong>qué problema resuelven</strong> estas arquitecturas, que veas el <strong>código real</strong> y que sepas <strong>cuándo y cómo cambiar de tecnología</strong> sin romperlo todo.</p>
</div>

Existe una confusión muy común entre quienes empiezan: "arquitectura hexagonal", "arquitectura limpia", "arquitectura de cebolla"… ¿son lo mismo? ¿son rivales? La respuesta corta es que **persiguen la misma idea** con distinta forma de contarla. En esta entrada vamos a entender esa idea, a verla en **código Java** y a responder la pregunta que de verdad importa en el día a día: **¿cómo cambio una pieza (base de datos, framework, servicio externo) sin reescribir toda la aplicación?**

## El problema que ambas arquitecturas resuelven

Imagina una aplicación pequeña recién hecha. Toda la lógica está mezclada: la clase que atiende una petición web también valida los datos, calcula reglas de negocio y llama directamente a la base de datos.

Funciona… hasta que algo cambia:

- Quieres **cambiar de base de datos** y descubres que tu lógica de negocio está pegada a las anotaciones del motor de base de datos.
- Quieres **probar** una regla de negocio y no puedes, porque necesitas levantar medio servidor.
- Quieres **cambiar de framework** web y te das cuenta de que tu lógica está dentro de los controladores.

El **acoplamiento** es el culpable: las **reglas de negocio** (lo importante, lo que no cambia) están pegadas a los **detalles técnicos** (base de datos, framework, HTTP), que sí cambian.

Así se ve el problema cuando **todo está mezclado**:

```text
Sin separación: cada pieza conoce a todas las demás

  HTTP ──▶ ┌───────────────────────────────────────┐
           │  Controlador                          │
           │   • valida datos                      │
           │   • reglas de negocio  ← lo importante│
           │   • habla con JPA/MySQL ← lo cambiante│
           └───────────────────────────────────────┘
      Cambiar la base de datos obliga a tocar la regla de negocio.
```

**Analogía:** piensa en una **computadora**. El "cerebro" (CPU, lógica) está separado de los **periféricos** (monitor, teclado, disco). Si mañana cambias el monitor, **no tocas el cerebro**: solo enchufas otro periférico. La arquitectura hexagonal y la limpia hacen eso mismo: separan tu **lógica de negocio** (el cerebro) de la **tecnología** (los periféricos).

> **Idea clave:** ambas arquitecturas persiguen **una sola meta**: que las **reglas de negocio no dependan de la tecnología**. Así, la tecnología se puede cambiar o reemplazar sin reescribir lo importante.

## Arquitectura hexagonal (puertos y adaptadores)

La propuso **Alistair Cockburn**. Su nombre "hexagonal" es solo una figura: el hexágono no significa "seis cosas", se usó para dibujar un núcleo con **varios lados** por los que entra y sale comunicación.

La idea se apoya en dos piezas: **puertos** y **adaptadores**.

```text
              MUNDO EXTERIOR                     NÚCLEO (reglas de negocio)
                                puerto de
        ┌───────────────┐       ENTRADA     ┌──────────────────────────┐
        │  Adaptador    │ ────────────────▶ │                          │
        │  de ENTRADA   │                   │   Dominio (entidades)    │
        │  REST / Test  │                   │          +               │
        └───────────────┘                   │   Casos de uso           │
                                            │                          │
        ┌───────────────┐       puerto de   │                          │
        │  Adaptador    │ ◀──────────────── │                          │
        │  de SALIDA    │       SALIDA      └──────────────────────────┘
        │  JPA / Mongo  │
        └───────────────┘
     Las flechas muestran quién conoce a quién: la infraestructura
     conoce al núcleo; el núcleo NO conoce a la infraestructura.
```

### Los puertos

Un **puerto** es una **interfaz**: un contrato que dice *qué* se puede hacer, **sin decir cómo**. Hay dos tipos:

- **Puertos de entrada** (o *driving*): lo que el **mundo exterior invoca** sobre tu aplicación. Ejemplo: "crear un libro".
- **Puertos de salida** (o *driven*): lo que tu aplicación **necesita del exterior**. Ejemplo: "guardar un libro".

### Los adaptadores

Un **adaptador** es la **implementación concreta** de un puerto, hecha con una tecnología específica:

- El **controlador REST** es un adaptador de **entrada** (traduce HTTP a una llamada al núcleo).
- El **repositorio con JPA** es un adaptador de **salida** (traduce el núcleo al motor de base de datos).
- Un **test** también es un adaptador de entrada: llama al núcleo de forma directa.

**Analogía:** el puerto es un **tomacorriente estándar** (la forma del enchufe). El adaptador es **lo que ves del otro lado**: por dentro puede haber 110V, 220V o un generador; tú solo enchufas. Como el tomacorriente es estándar, **puedes cambiar la fuente de energía sin cambiar tus aparatos**.

> **Idea clave:** las **dependencias apuntan hacia el núcleo**: la infraestructura conoce al dominio, pero el **dominio no conoce** a la infraestructura. El núcleo define la interfaz (puerto); la tecnología la implementa (adaptador).

## Arquitectura limpia

La popularizó **Robert C. Martin** ("Uncle Bob"). Comparte el objetivo, pero lo organiza como **capas concéntricas**, con el **dominio en el centro**:

| Capa | Qué contiene | Conoce a… |
| --- | --- | --- |
| **Entidades** | Reglas de negocio esenciales (el "corazón") | Solo a sí misma |
| **Casos de uso** | Orquestan el flujo de la aplicación | Entidades |
| **Adaptadores de interfaz** | Traducen entre el núcleo y el mundo (controladores, repositorios) | Casos de uso |
| **Frameworks y controladores** | Spring, JPA, la base de datos, la web | Todo lo anterior |

Vistas como capas, se ven así (el centro es lo más estable):

```text
            ┌───────────────────────────────────────────────┐
            │  Frameworks y controladores (Spring, JPA, BD) │
            │   ┌───────────────────────────────────────┐   │
            │   │  Adaptadores de interfaz              │   │
            │   │   (controladores, repositorios)       │   │
            │   │    ┌───────────────────────────┐      │   │
            │   │    │     Casos de uso          │      │   │
            │   │    │      ┌───────────────┐    │      │   │
            │   │    │      │  Entidades    │    │      │   │
            │   │    │      │   (dominio)   │    │      │   │
            │   │    │      └───────────────┘    │      │   │
            │   │    └───────────────────────────┘      │   │
            │   └───────────────────────────────────────┘   │
            └───────────────────────────────────────────────┘
                Las dependencias apuntan SIEMPRE hacia el centro.
```

La regla que lo sostiene todo se llama **regla de dependencia**:

> **Idea clave (regla de dependencia):** las dependencias **siempre apuntan hacia adentro**. El código del centro **nunca** importa código de las capas externas. Por eso el dominio no tiene ni una línea de Spring, JPA o HTTP.

**Analogía:** son **capas de una cebolla**. El centro es la parte más valiosa y estable; las capas de afuera (tecnología) pueden cambiar sin afectar al centro. Si dependieras del exterior, el centro se contaminaría.

### ¿Y entonces cuál es la diferencia?

Hexagonal y limpia **no compiten**: son **dos formas de contar el mismo principio**. De hecho, puedes ver la hexagonal como:

```
 ┌─────────────────────────────────────────────┐
 │  Infraestructura (adaptadores)              │
 │  Controlador REST   Repositorio JPA   Email │
 └───────────┬───────────────────▲─────────────┘
             │ implementa        │ implementa
 ┌───────────▼───────────────────┴─────────────┐
 │  Aplicación (casos de uso + puertos)        │
 │  CrearLibroCasoDeUso    RepositorioLibros   │
 └───────────────────┬─────────────────────────┘
                     │ usa
 ┌───────────────────▼─────────────────────────┐
 │  Dominio (entidades y reglas de negocio)    │
 │  Libro                                      │
 └─────────────────────────────────────────────┘
```

| Aspecto | Hexagonal | Limpia |
| --- | --- | --- |
| **Centro** | El dominio y los casos de uso | Las entidades y los casos de uso |
| **Forma de explicarlo** | Puertos y adaptadores (simetría entrada/salida) | Capas concéntricas (regla de dependencia) |
| **Idea que las une** | Aislar el negocio de la tecnología | Aislar el negocio de la tecnología |
| **Cuándo se usa el nombre** | Cuando se habla de entradas/salidas y adaptadores | Cuando se habla de capas y de la regla de dependencia |

> **Idea clave:** la diferencia es de **vocabulario**, no de esencia. La hexagonal pone el foco en **cómo entra y sale** la información; la limpia, en **cuántas capas** hay y en la **dirección de las dependencias**. El código que probarás funciona en las dos.

## Un mismo ejemplo en Java (código limpio)

Vamos a construir un caso muy simple: **crear un libro**. Lo haremos con las reglas de la arquitectura y, de paso, con **principios de código limpio** (nombres claros, funciones pequeñas, inmutabilidad y dependencia de interfaces, no de clases concretas).

Antes del código, ubica el **recorrido de una petición**:

```text
  HTTP POST /libros
        │
        ▼
 ┌────────────────┐  llama  ┌──────────────────┐  usa   ┌──────────────────┐
 │  Controlador   │────────▶│   Caso de uso    │───────▶│  Puerto de       │
 │  (adaptador    │         │  CrearLibro...   │        │  salida          │
 │   de entrada)  │         └──────────────────┘        │ RepositorioLibros│
 └────────────────┘                                     └────────┬─────────┘
                                                                 │ implementa
                                                        ┌────────▼─────────┐
                                                        │ Adaptador (JPA   │
                                                        │ o en memoria)    │
                                                        └──────────────────┘
```

### 1. El dominio (el centro)

El dominio no conoce nada del exterior. Además, un `record` de Java es **inmutable** (una vez creado no cambia), lo que evita errores.

```java
// Dominio: reglas de negocio puras. NO conoce Spring, JPA, REST ni la base de datos.
public record Libro(Long id, String titulo, String autor, int anio) {

    // El "constructor compacto" valida al crear: el objeto nunca nace inválido.
    public Libro {
        if (titulo == null || titulo.isBlank()) {
            throw new IllegalArgumentException("El título es obligatorio");
        }
        if (autor == null || autor.isBlank()) {
            throw new IllegalArgumentException("El autor es obligatorio");
        }
        if (anio < 0) {
            throw new IllegalArgumentException("El año no puede ser negativo");
        }
    }
}
```

### 2. Los puertos (las interfaces)

Recuerda: el puerto de **salida** lo define el núcleo (porque es algo que *necesita*); el de **entrada** es el contrato que ofrece hacia afuera.

```java
// Puerto de SALIDA: lo que el núcleo NECESITA del exterior (aquí, persistir).
// Lo define el núcleo, no la infraestructura.
public interface RepositorioLibros {
    Libro guardar(Libro libro);
    Optional<Libro> buscarPorId(Long id);
}
```

```java
// Puerto de ENTRADA: el contrato con el que el mundo le pide algo al núcleo.
public interface CrearLibroCasoDeUso {
    Libro ejecutar(String titulo, String autor, int anio);
}
```

### 3. El caso de uso

Orquesta el flujo. Fíjate en un detalle clave: **recibe el repositorio como interfaz** por el constructor. No sabe —ni le importa— si por detrás hay MySQL o una lista en memoria.

```java
// Caso de uso: depende de INTERFACES (puertos), nunca de clases concretas.
public class CrearLibroServicio implements CrearLibroCasoDeUso {

    private final RepositorioLibros repositorio;

    // Inyección por constructor: la dependencia llega desde afuera.
    public CrearLibroServicio(RepositorioLibros repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public Libro ejecutar(String titulo, String autor, int anio) {
        Libro nuevo = new Libro(null, titulo, autor, anio); // el id lo asigna el repositorio
        return repositorio.guardar(nuevo);
    }
}
```

### 4. Los adaptadores

Ahora las **implementaciones concretas**. Empezamos con una **en memoria**, ideal para pruebas y para empezar sin base de datos.

```java
// Adaptador de SALIDA para pruebas: implementa el puerto con un simple Map.
public class RepositorioLibrosEnMemoria implements RepositorioLibros {

    private final Map<Long, Libro> datos = new HashMap<>();
    private long siguienteId = 1;

    @Override
    public Libro guardar(Libro libro) {
        Long id = (libro.id() == null) ? siguienteId++ : libro.id();
        Libro guardado = new Libro(id, libro.titulo(), libro.autor(), libro.anio());
        datos.put(id, guardado);
        return guardado;
    }

    @Override
    public Optional<Libro> buscarPorId(Long id) {
        return Optional.ofNullable(datos.get(id));
    }
}
```

El mismo puerto, ahora con **JPA** (producción). El núcleo no cambia **ni una línea**.

```java
// Adaptador de SALIDA para producción: mismo puerto, otra tecnología (JPA).
public class RepositorioLibrosJpa implements RepositorioLibros {

    private final EntityManager entityManager;

    public RepositorioLibrosJpa(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    public Libro guardar(Libro libro) {
        LibroEntidad entidad = LibroMapper.aEntidad(libro);
        entityManager.persist(entidad);
        return LibroMapper.aDominio(entidad);
    }

    @Override
    public Optional<Libro> buscarPorId(Long id) {
        return Optional.ofNullable(entityManager.find(LibroEntidad.class, id))
                .map(LibroMapper::aDominio);
    }
}
```

Y el adaptador de **entrada**, un controlador REST. Su trabajo es **traducir HTTP** al caso de uso, no contener reglas de negocio.

```java
// Adaptador de ENTRADA: traduce HTTP -> llamada al caso de uso. Sin lógica de negocio.
@RestController
@RequestMapping("/libros")
public class LibrosController {

    private final CrearLibroCasoDeUso crearLibro;

    public LibrosController(CrearLibroCasoDeUso crearLibro) {
        this.crearLibro = crearLibro;
    }

    @PostMapping
    public ResponseEntity<LibroRespuesta> crear(@RequestBody CrearLibroPeticion peticion) {
        Libro libro = crearLibro.ejecutar(peticion.titulo(), peticion.autor(), peticion.anio());
        return ResponseEntity.status(HttpStatus.CREATED).body(LibroRespuesta.desde(libro));
    }
}
```

Los **DTO** separan lo que viaja por HTTP de tu modelo de dominio (buena práctica: no expongas tu dominio directamente).

```java
// DTO de entrada: lo que llega por HTTP.
public record CrearLibroPeticion(String titulo, String autor, int anio) {}

// DTO de salida: lo que devolvemos por HTTP.
public record LibroRespuesta(Long id, String titulo, String autor, int anio) {
    public static LibroRespuesta desde(Libro libro) {
        return new LibroRespuesta(libro.id(), libro.titulo(), libro.autor(), libro.anio());
    }
}
```

### 5. El "cableado" (composición)

Este es el **único** lugar donde se decide qué adaptador concreto se usa. Es como enchufar el tomacorriente que quieras.

```java
// Composición: aquí se elige la tecnología real. El núcleo no lo sabe.
RepositorioLibros repositorio = new RepositorioLibrosEnMemoria(); // en producción: new RepositorioLibrosJpa(...)
CrearLibroCasoDeUso casoDeUso = new CrearLibroServicio(repositorio);
```

### 6. Probarlo sin base de datos

Aquí se ve el premio: el núcleo se prueba **sin servidor ni base de datos**, porque las reglas no dependen de la tecnología.

```java
@Test
void creaUnLibroYLeAsignaUnId() {
    RepositorioLibros repositorio = new RepositorioLibrosEnMemoria();
    CrearLibroCasoDeUso casoDeUso = new CrearLibroServicio(repositorio);

    Libro libro = casoDeUso.ejecutar("Rayuela", "Julio Cortázar", 1963);

    assertNotNull(libro.id());
    assertEquals("Rayuela", libro.titulo());
}
```

## Principios de código limpio que se ven en el ejemplo

La arquitectura no vive sola: se sostiene con **código limpio**. Estos son los principios que aplicamos:

- **Depender de abstracciones, no de implementaciones** (el principio de **inversión de dependencias**, la "D" de SOLID): el caso de uso depende de `RepositorioLibros`, no de `RepositorioLibrosJpa`.
- **Responsabilidad única** (la "S" de SOLID): el dominio valida reglas, el caso de uso orquesta, el controlador traduce HTTP, el repositorio persiste. Cada clase hace **una** cosa.
- **Nombres claros:** `CrearLibroCasoDeUso`, `RepositorioLibros`, `guardar`. El nombre dice **qué** hace, sin abreviaturas crípticas.
- **Inmutabilidad:** `record`s en lugar de clases con *setters*. Menos estado mutable, menos errores.
- **Validación temprana:** el objeto nace válido o no nace. Así, el resto del código puede confiar en él.
- **Funciones pequeñas:** cada método hace una tarea corta y fácil de leer.
- **Sin framework en el núcleo:** el dominio se puede leer sin saber Spring, JPA ni REST.

> **Idea clave:** la arquitectura te da la **estructura**; el código limpio te da la **claridad** dentro de esa estructura. La una sin la otra no sirve.

## Cuándo conviene cambiar de tecnología (y cómo hacerlo)

Esta es la razón práctica de todo lo anterior: **poder cambiar la tecnología sin reescribir el negocio**.

### Señales de que toca cambiar

- El motor de base de datos **ya no aguanta** o su costo/licencia se volvió inviable.
- Necesitas **capacidades nuevas** que la tecnología actual no ofrece (por ejemplo, búsqueda geoespacial o de texto).
- El **framework quedó obsoleto** o sin soporte.
- Quieres cambiar un **servicio externo** por otro (correo, SMS, pasarela de pagos).
- Necesitas **dividir** un sistema grande en servicios más pequeños.

### Cómo se hace el cambio

Como el núcleo depende de **interfaces**, el cambio sigue casi siempre estos pasos:

1. **Identifica el puerto** implicado (por ejemplo, `RepositorioLibros`).
2. **Crea un adaptador nuevo** que implemente ese mismo puerto con la tecnología nueva.
3. **Prueba el adaptador nuevo** con tests propios.
4. **Cambia el "cableado"**: donde eliges el adaptador, apunta al nuevo.
5. **Deja los tests del núcleo como están**: deben seguir pasando. Si no pasan, es señal de que algo del núcleo quedó acoplado.

Fíjate que **solo cambia el adaptador**, nunca el núcleo:

```text
            ANTES                          DESPUÉS
        ┌────────────┐                 ┌────────────┐
        │ Caso de uso│                 │ Caso de uso│   ← no cambia
        └──────┬─────┘                 └──────┬─────┘
               │ usa                          │ usa
        ┌──────▼──────────┐            ┌──────▼──────────┐
        │ Puerto          │            │ Puerto          │   ← no cambia
        │ RepositorioLibros│           │ RepositorioLibros│
        └──────▲──────────┘            └──────▲──────────┘
               │ implementa                   │ implementa
        ┌──────┴──────────┐            ┌──────┴──────────┐
        │ RepositorioJpa  │            │ RepositorioMongo│   ← único cambio
        └─────────────────┘            └─────────────────┘
```

### Ejemplo: cambiar la base de datos

Pasamos de **MySQL (JPA)** a **MongoDB**. Lo único que se escribe es un adaptador nuevo:

```java
// Nuevo adaptador para MongoDB: implementa el MISMO puerto.
// El dominio y el caso de uso NO se tocan.
public class RepositorioLibrosMongo implements RepositorioLibros {

    private final MongoCollection<Document> coleccion;

    public RepositorioLibrosMongo(MongoCollection<Document> coleccion) {
        this.coleccion = coleccion;
    }

    @Override
    public Libro guardar(Libro libro) {
        Document documento = LibroMapper.aDocumento(libro);
        coleccion.insertOne(documento);
        return libro;
    }

    @Override
    public Optional<Libro> buscarPorId(Long id) {
        Document documento = coleccion.find(Filters.eq("_id", id)).first();
        return Optional.ofNullable(documento).map(LibroMapper::aDominio);
    }
}
```

Solo cambia el cableado, de nuevo:

```java
// Antes: new RepositorioLibrosJpa(entityManager);
RepositorioLibros repositorio = new RepositorioLibrosMongo(coleccion);
```

### Ejemplo: cambiar un servicio externo (correo por SMS)

Agregamos un **puerto de salida** nuevo. El núcleo lo usa como interfaz; la tecnología va en los adaptadores.

```java
// Puerto de salida nuevo.
public interface NotificadorBienvenida {
    void notificar(String destino, String tituloLibro);
}
```

```java
// Adaptador A: correo.
public class NotificadorEmail implements NotificadorBienvenida {
    @Override
    public void notificar(String destino, String tituloLibro) {
        // ... enviar correo con la tecnología elegida
    }
}
```

```java
// Adaptador B: SMS. Si mañana quieres SMS, creas esta clase y cambias el cableado.
// El caso de uso NO cambia: sigue dependiendo de NotificadorBienvenida.
public class NotificadorSms implements NotificadorBienvenida {
    @Override
    public void notificar(String destino, String tituloLibro) {
        // ... enviar SMS con la tecnología elegida
    }
}
```

> **Idea clave:** cambiar de tecnología debería ser "**agregar un adaptador y mover un cable**", no "reescribir la aplicación". Si el cambio te obliga a tocar el dominio, la arquitectura se está rompiendo.

### Pero no es gratis: lo que debes vigilar

- **Mapeo de datos:** casi siempre hay que traducir entre el modelo del dominio y el de la tecnología (`Mapper`).
- **Migrar la información existente** (los datos viejos) es un trabajo aparte, no lo resuelve la arquitectura.
- **Cambios graduales:** para sistemas grandes se suele ir cambiando **poco a poco** (patrón *strangler fig*: lo nuevo convive con lo viejo y lo va reemplazando).
- **No hay magia:** la arquitectura **reduce** el costo del cambio, no lo elimina.

## Errores y consideraciones para quien empieza

- **Sobre-ingeniería:** no crees un puerto para absolutamente todo. Crea interfaces donde de verdad esperas **variar** la tecnología o **probar** el núcleo. Un puerto por cada clase es ruido.
- **Entidad anémica:** una clase de dominio llena de *getters* y *setters* pero **sin reglas** es una señal de que la lógica se fue a otra parte (a los servicios o al controlador).
- **Lógica en el controlador:** el controlador solo **traduce** HTTP. Si ahí calculas reglas de negocio, rompes la arquitectura.
- **Dominio contaminado:** si tu dominio importa `jakarta.persistence`, `org.springframework` o usa `@Entity`, dejó de ser independiente.
- **Confundir capa con carpeta:** crear carpetas `domain`, `application`, `infrastructure` no basta. Lo que importa es **hacia dónde apuntan las dependencias**.
- **Empezar por el hexágono:** no hace falta montar toda la parafernalia en un proyecto diminuto. Empieza separando **dominio** y **casos de uso**, y crece cuando lo necesites.
- **Copiar sin entender:** la arquitectura es un **medio**, no un fin. Si un proyecto necesita simplicidad, la simplicidad también es una decisión de diseño válida.

> **Idea clave:** la mejor arquitectura es la **más simple que resuelva tu problema hoy**, sin cerrarte la puerta a cambiar mañana. Ni un código espagueti, ni un castillo de capas para un juguete.

## Chuleta: hexagonal vs. limpia

| Pregunta | Respuesta |
| --- | --- |
| ¿Persiguen lo mismo? | **Sí:** aislar el negocio de la tecnología |
| ¿Qué define la hexagonal? | **Puertos** (interfaces) y **adaptadores** (implementaciones) |
| ¿Qué define la limpia? | **Capas concéntricas** y la **regla de dependencia** |
| ¿Hacia dónde apuntan las dependencias? | **Hacia el núcleo** (hacia adentro) |
| ¿Qué prueba sostiene el patrón? | El principio de **inversión de dependencias** (SOLID) |
| ¿Cómo se cambia de tecnología? | Se crea un **adaptador nuevo** y se mueve el **cableado** |
| ¿Qué NO debe tocar la tecnología? | El **dominio** y los **casos de uso** |

## Glosario mínimo

- **Dominio:** las reglas de negocio esenciales; el centro que no depende de nada externo.
- **Caso de uso:** la clase que orquesta un flujo de la aplicación usando los puertos.
- **Puerto:** una **interfaz** que dice *qué* operaciones existen, sin decir *cómo*.
- **Adaptador:** una **implementación** concreta de un puerto, hecha con una tecnología.
- **Puerto de entrada (driving):** lo que el exterior invoca sobre el núcleo.
- **Puerto de salida (driven):** lo que el núcleo necesita del exterior.
- **Regla de dependencia:** las dependencias siempre apuntan **hacia el núcleo**.
- **Inversión de dependencias (DIP):** depender de **abstracciones**, no de implementaciones.
- **DTO:** objeto simple que transporta datos entre capas (por ejemplo, lo que viaja por HTTP).
- **Mapper:** clase que traduce entre modelos (dominio y tecnología).
- **Entidad anémica:** objeto de dominio con datos pero **sin reglas de negocio**.

## Ejercicios para comprobar lo aprendido

Resuelve cada pregunta eligiendo **una sola opción** (A, B o C). Si aciertas, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> ¿Cuál es la diferencia entre un <strong>puerto</strong> y un <strong>adaptador</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">El puerto es la implementación y el adaptador es la interfaz.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">El puerto es la interfaz (el contrato) y el adaptador es la implementación concreta.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Son sinónimos: se puede usar cualquiera de los dos nombres.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>puerto</strong> es una interfaz que dice <em>qué</em> se puede hacer; el <strong>adaptador</strong> es la clase concreta que lo implementa con una tecnología (JPA, REST, memoria…).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> ¿Hacia dónde apuntan las dependencias en estas arquitecturas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Hacia afuera: el dominio importa la infraestructura.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Hacia el núcleo: la infraestructura conoce al dominio, pero el dominio no conoce a la infraestructura.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No importa la dirección mientras compile.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Es la <strong>regla de dependencia</strong>: todo apunta hacia el centro. Así, cambiar la tecnología de afuera no obliga a tocar el negocio.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Puede el <strong>dominio</strong> importar clases de Spring o JPA?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Sí, siempre que sea solo para anotar entidades.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Sí, es lo habitual en estos estilos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">No: el dominio debe ser independiente de la tecnología.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Si el dominio importa el framework, deja de ser independiente. El framework vive en los <strong>adaptadores</strong>, no en el centro.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> ¿Cuál es la función de un <strong>caso de uso</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Orquestar un flujo de la aplicación usando los puertos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Guardar los datos directamente en la base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Definir el diseño de la interfaz gráfica.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El caso de uso <em>coordina</em> el flujo (por ejemplo, validar y guardar) apoyándose en los <strong>puertos</strong>. Guardar en la base de datos es tarea del <strong>adaptador</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> En la arquitectura hexagonal, ¿qué es un <strong>puerto de salida</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Lo que el mundo exterior invoca sobre el núcleo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Lo que el núcleo necesita del exterior, como guardar o notificar.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La respuesta HTTP que devuelve el servidor.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>puerto de salida</strong> (driven) expresa una necesidad del núcleo (por ejemplo, un repositorio). Lo que el exterior invoca es un <em>puerto de entrada</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> Si cambias el motor de base de datos, ¿qué debería reescribirse?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Todo el dominio y los casos de uso.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Solo el adaptador que implementa el puerto; el núcleo no se toca.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Los controladores REST.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Se escribe un <strong>adaptador</strong> nuevo que implemente el mismo puerto y se cambia el <em>cableado</em>. Si tuvieras que tocar el dominio, la arquitectura estaría rota.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> ¿Qué principio SOLID es la base de este patrón?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Abierto/cerrado (OCP).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Responsabilidad única (SRP).</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Inversión de dependencias (DIP).</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>DIP</strong> dice: depende de <em>abstracciones</em>, no de implementaciones. Por eso el núcleo define puertos (interfaces) y la infraestructura los implementa.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿Por qué el caso de uso recibe el repositorio como <strong>interfaz</strong> en el constructor?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para depender de la abstracción y poder cambiar de implementación y probar fácil.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Porque Java obliga a usar interfaces en el constructor.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para que el repositorio sea más rápido.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Es <strong>inyección de dependencias</strong> sobre una abstracción: el caso de uso no sabe si detrás hay MySQL o una lista en memoria, y se puede probar sin base de datos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> ¿Qué significa que una entidad de dominio sea <strong>anémica</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Que está bien diseñada y no tiene dependencias.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que tiene datos pero ninguna regla de negocio: la lógica se fue a otra parte.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Que es inmutable, como un record.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una entidad <em>anémica</em> solo guarda datos (getters/setters) y quedó sin sus reglas. Es una señal de que la lógica se dispersó por los servicios o los controladores.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> ¿Qué NO debería hacer el <strong>controlador REST</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Traducir la petición HTTP y llamar al caso de uso.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Contener las reglas de negocio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Devolver un código de estado HTTP.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El controlador es un <strong>adaptador de entrada</strong>: solo <em>traduce</em>. Las reglas de negocio viven en el dominio y los casos de uso, nunca en el controlador.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> ¿Cuál es la relación entre <strong>arquitectura hexagonal</strong> y <strong>arquitectura limpia</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Persiguen la misma idea (aislar el negocio de la tecnología) con distinto vocabulario.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Son incompatibles: hay que elegir una y descartar la otra.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La hexagonal solo funciona con seis capas.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Son <em>dos formas de contar lo mismo</em>. La hexagonal enfatiza puertos y adaptadores; la limpia, capas y la regla de dependencia. No compiten.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> ¿Cuándo es un error aplicar estas arquitecturas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Nunca: siempre hay que usarlas en todo proyecto.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Cuando se crea complejidad innecesaria (puertos para todo) en un proyecto que no la necesita.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Cuando el equipo usa Java.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>sobre-ingeniería</strong> es un riesgo real. Crea puertos donde de verdad esperas variar la tecnología o necesitas probar el núcleo; para lo demás, mantén la simplicidad.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> ¿Por qué el ejemplo usa <strong>DTO</strong> y no devuelve el objeto de dominio directamente por HTTP?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para separar lo que viaja por la red del modelo de dominio y no exponerlo ni acoplarlo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Porque Java no permite enviar objetos de dominio por HTTP.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque los DTO son más rápidos que las entidades.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>DTO</strong> es la forma de la información en el borde (HTTP). Así el modelo de dominio puede evolucionar sin romper el contrato público de la API.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> En el ejemplo, un <strong>record</strong> de Java se usa para el dominio. ¿Cuál es la ventaja principal?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Que permite modificar el objeto libremente con setters.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que es inmutable: una vez creado no cambia, y eso evita errores de estado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Que se conecta solo a la base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>inmutabilidad</strong> reduce los errores: menos estado que cambia por sorpresa. Es un principio de código limpio que encaja perfecto con el núcleo estable.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> El constructor del <strong>Libro</strong> lanza excepción si el título está vacío. ¿Cómo se llama esa práctica?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Validación temprana: el objeto nace válido o no nace.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Serialización.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Inyección de dependencias.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con <strong>validación temprana</strong>, el resto del código puede confiar en que el objeto siempre es coherente. No hay que repetir comprobaciones por todas partes.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> ¿Para qué sirve un <strong>Mapper</strong> (por ejemplo, <em>LibroMapper</em>) en este estilo?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para validar las reglas de negocio del dominio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para traducir entre el modelo de dominio y el modelo de la tecnología (entidad, documento).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para elegir qué adaptador se usa en el cableado.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>Mapper</strong> evita que el dominio se contamine con la forma de la tecnología: traduce de un lado al otro. Es parte normal del costo de estas arquitecturas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> Quieres pasar de notificar por <strong>correo</strong> a notificar por <strong>SMS</strong>. ¿Cómo se hace sin tocar el núcleo?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Cambiando el caso de uso para que llame a la API de SMS.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Creando un adaptador nuevo que implemente el mismo puerto y cambiando el cableado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Reescribiendo el dominio porque cambió el canal.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El caso de uso depende de la interfaz <em>NotificadorBienvenida</em>. Solo cambias qué clase la implementa: <strong>un adaptador nuevo y un cable movido</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> Para reemplazar un sistema grande poco a poco, dejando que lo nuevo conviva con lo viejo, ¿qué patrón se suele usar?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Big bang: apagar todo y reescribir en un fin de semana.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Strangler fig: lo nuevo va reemplazando lo viejo de forma gradual.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Copiar y pegar el sistema anterior.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>strangler fig</strong> reemplaza de a poco, reduciendo el riesgo. Es lo recomendado cuando el sistema es grande y no puedes permitirte una caída.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> ¿Qué trabajo <strong>NO</strong> resuelve la arquitectura por sí sola al cambiar de base de datos?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Aislar el dominio de la tecnología de persistencia.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Permitir probar el núcleo sin base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Migrar los datos existentes de un motor al otro.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La arquitectura <em>reduce</em> el costo del cambio, pero <strong>no es magia</strong>: mover los datos viejos es un trabajo aparte que hay que planear con cuidado.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> Estás empezando un proyecto pequeño. ¿Cuál es la recomendación más sensata?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Montar todos los puertos y adaptadores desde el primer día, sin excepción.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Empezar separando dominio y casos de uso, y crecer cuando de verdad lo necesites.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No separar nada: la arquitectura estorba siempre.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La mejor arquitectura es <strong>la más simple que resuelva tu problema hoy</strong>. Separa lo esencial desde el inicio y agrega estructura solo cuando aparezca la necesidad real.</p>
</div>

## Para seguir estudiando

Ya tienes la idea que une a estas arquitecturas y viste cómo se refleja en código. El siguiente paso natural es profundizar en las piezas que aquí solo rozamos:

- **Bases de datos:** qué hay detrás de un repositorio y cómo se modela la persistencia.
- **Backend y APIs:** cómo se construyen los adaptadores de entrada (controladores, validaciones, autenticación).
- **Pruebas y calidad:** cómo probar el núcleo y los adaptadores por separado.
- **Arquitectura y diseño:** monolito, microservicios y patrones que se apoyan en estas mismas ideas.

> **Recordatorio final:** no te preocupes por memorizar nombres ("hexagonal", "limpia", "cebolla"). Quédate con **la idea**: el negocio en el centro, la tecnología en el borde, y las dependencias apuntando **hacia adentro**. Con eso, cualquier arquitectura nueva te resultará familiar.
