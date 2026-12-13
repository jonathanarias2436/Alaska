---
titulo: "Concurrencia y paralelismo: del sistema operativo a la programación reactiva"
descripcion: "Guía para principiantes sobre concurrencia y paralelismo: qué significan, cómo funcionan a nivel de sistema operativo y de procesador, cómo se usan desde una aplicación (hilos, pools, async/await) y las diferencias entre programación convencional y reactiva."
area: "desarrollo-web"
categoria: "fundamentos"
fecha: 2026-12-13
orden: 3
nivel: "principiante"
etiquetas: ["concurrencia", "paralelismo", "sistemas operativos", "hilos", "async", "programación reactiva", "CPU"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Es un capítulo de fundamentos. No necesitas saber sistemas operativos ni haber usado hilos antes. La meta es que entiendas <strong>qué significan</strong> concurrencia y paralelismo, <strong>dónde viven</strong> (sistema operativo, procesador y aplicación) y <strong>cómo se relacionan</strong> con la programación convencional y la reactiva. Leé las ideas cortas, quedate con las analogías y resolvé los ejercicios al final.</p>
</div>

Hay dos palabras que se usan como si fueran lo mismo, y no lo son: **concurrencia** y **paralelismo**. Entender la diferencia es la llave que abre todo lo demás: por qué existen los hilos, qué hace el sistema operativo, por qué tu servidor se cuelga bajo carga y por qué apareció la **programación reactiva**.

La idea central de esta entrada: la concurrencia y el paralelismo existen en **tres niveles** que se conectan entre sí.

| Nivel | Pregunta que responde | Piezas clave |
| --- | --- | --- |
| **Sistema operativo** | ¿Quién reparte el trabajo? | Procesos, hilos, planificador |
| **Procesador (CPU)** | ¿Cuánto trabajo real a la vez? | Núcleos, cachés, memoria |
| **Aplicación** | ¿Cómo lo uso desde mi código? | Hilos, pools, async/await, reactivo |

> **Idea clave:** primero entiende **el problema** (hacer varias cosas a la vez) y **el hardware** (qué se puede ejecutar de verdad al mismo tiempo). Recién después tiene sentido hablar de hilos, `async` o programación reactiva: son **formas de aprovechar** ese hardware.

## Concurrencia vs. paralelismo: la distinción clave

- **Concurrencia** es **tratar con muchas cosas a la vez**. Las tareas avanzan intercaladas, pero en cada instante se ejecuta **una sola** (en un solo núcleo). Es una forma de **organizar** el trabajo.
- **Paralelismo** es **ejecutar muchas cosas al mismo tiempo**. Necesita **varios núcleos** de verdad, y las tareas avanzan **simultáneamente**. Es una forma de **ejecutar**.

**Analogía:** un **cocinero** atendiendo tres sartenes. Corta la cebolla, mientras se dora le da vuelta a la carne, y así. Es **concurrencia**: parece que hace todo a la vez, pero en realidad **alterna**. Ahora pon **tres cocineros**: cada uno cuida una sartén **en el mismo instante**. Eso es **paralelismo**.

```mermaid
flowchart TB
  subgraph CONC["Concurrencia — 1 núcleo, alternando"]
    direction LR
    A1["A"] --> B1["B"] --> A2["A"] --> C1["C"] --> B2["B"] --> A3["A"]
  end
  subgraph PAR["Paralelismo — 2 núcleos, a la vez"]
    direction LR
    N1["Núcleo 1: A A A A …"]
    N2["Núcleo 2: B B B B …"]
  end
```

En concurrencia hay una tarea a la vez, pero varias "en vuelo". En paralelismo, dos tareas avanzan de verdad en el mismo instante.

> **Idea clave:** la concurrencia es **estructura** (cómo organizo mi código para manejar varias tareas); el paralelismo es **velocidad** (cuántas cosas corren a la vez de verdad). Puedes tener concurrencia **sin** paralelismo (un solo núcleo), pero el paralelismo **siempre** implica concurrencia.

## Nivel sistema operativo: procesos, hilos y el planificador

Tu computador tiene **menos núcleos** que tareas queriendo ejecutarse. El **sistema operativo (SO)** es el árbitro que reparte ese tiempo.

### Programa, proceso e hilo

- **Programa:** un archivo en disco (tu `.exe`, tu app). Está quieto.
- **Proceso:** un programa **en ejecución**, con su propia **memoria** aislada. Un proceso no puede leer la memoria de otro sin permiso del SO.
- **Hilo (thread):** la unidad que el SO ejecuta. Un proceso tiene **uno o varios** hilos, y estos **comparten la memoria** del proceso.

**Analogía:** el **programa** es la receta; el **proceso** es la cocina (con sus utensilios, aislada); los **hilos** son los cocineros **dentro de esa misma cocina**, compartiendo los mismos ingredientes.

```mermaid
flowchart TB
  subgraph P["Proceso — memoria propia y aislada"]
    M["Memoria compartida: variables, objetos…"]
    H1["Hilo 1 (su pila)"]
    H2["Hilo 2 (su pila)"]
    H3["Hilo 3 (su pila)"]
    M --- H1
    M --- H2
    M --- H3
  end
```

Los hilos comparten la memoria → coordinarse cuesta. Otro proceso NO puede tocar esta memoria sin ayuda del SO.

> **Idea clave:** la gran diferencia es **qué comparten**. Cambiar de **proceso** es caro y seguro (memoria aislada); cambiar de **hilo** es barato y riesgoso (memoria compartida). Casi todos los problemas de concurrencia nacen de esa memoria compartida.

### El planificador, el *timeslice* y el cambio de contexto

El SO tiene un **planificador** (scheduler). Como hay más hilos que núcleos, reparte el tiempo: le da a cada hilo un **turno** (timeslice) y luego lo cambia por otro.

- **Cambio de contexto:** guardar el estado de un hilo (sus registros, su posición) y cargar el del siguiente. Es rápido, pero **no es gratis**: si cambias demasiado, gastas tiempo cambiando en vez de trabajando.
- **Preemptivo:** el SO puede **quitarle** el turno a un hilo sin su permiso. Así ningún hilo "se cuelga" con la máquina.

```mermaid
flowchart LR
  A["Turno de A"] -->|cambio de contexto| B["Turno de B"] -->|cambio de contexto| A2["Turno de A"] -->|cambio de contexto| C["Turno de C"] -->|cambio de contexto| B2["Turno de B"]
```

El planificador va repartiendo el tiempo de un núcleo en turnos. En cada cambio de contexto guarda el estado del hilo que sale y carga el del que entra.

Los hilos pasan por **estados**: *nuevo → listo → en ejecución → (en espera si bloquea) → terminado*. Cuando un hilo espera algo lento (leer disco, red), el SO lo pone **en espera** y **no le da CPU** mientras espera: eso es lo que hace que la máquina siga siendo usable.

## Nivel procesador (CPU): núcleos, cachés y memoria

El SO reparte el tiempo, pero el **trabajo de verdad** ocurre en el **procesador**.

- **Núcleo (core):** una unidad que ejecuta instrucciones. 8 núcleos = 8 cosas de verdad al mismo tiempo.
- **Hiperhilos (SMT / Hyper-Threading):** un núcleo físico puede aparentar **dos lógicos**. Ayuda, pero no es como duplicar los núcleos.
- **Frecuencia:** la "velocidad" del núcleo (GHz). Durante años subirla fue el camino; se topó con un muro (calor/energía) y por eso hoy se **añaden núcleos**, no velocidad.

### La memoria no es "una sola"

La memoria es **jerárquica** y esto explica muchos problemas:

```mermaid
flowchart TB
  subgraph CPU["CPU"]
    direction LR
    subgraph N1["Núcleo 1"]
      L1["L1 / L2 — caché rápida y privada"]
    end
    subgraph N2["Núcleo 2"]
      L1b["L1 / L2 — caché rápida y privada"]
    end
    L3["L3 — caché compartida"]
    L1 --- L3
    L1b --- L3
  end
  RAM[("Memoria principal (RAM)")]
  L3 --- RAM
```

- Las **cachés** (L1, L2, L3) guardan copias de datos para no ir a la RAM, que es lenta a su lado.
- Cuando **varios núcleos** comparten datos, el hardware debe mantener las copias **coherentes** entre cachés. Eso cuesta.
- Por eso **compartir estado mutable** entre hilos no solo es peligroso: también es **lento**.

**Analogía:** cada núcleo tiene **su propio cuaderno de apuntes** (su caché). Si dos escriben en hojas que deberían decir lo mismo, alguien tiene que ir a **avisarles** que su hoja quedó desactualizada. Cuantas más personas escriben en el mismo papel, más avisos y más caos.

> **Idea clave:** el hardware ya "piensa" en varios núcleos. Compartir memoria **mutable** entre ellos te obliga a sincronizar. Si en cambio los datos **no cambian** (inmutabilidad) o **no se comparten**, el hardware va mucho más rápido y tú vives más tranquilo.

## Nivel aplicación: hilos, pools, async/await y corrutinas

Aquí es donde tu **código** toca todo lo anterior.

### El modelo clásico: hilos y *thread pool*

- **Hilo por petición:** cada petición atiende en su propio hilo. Simple de entender, pero **cada hilo cuesta memoria** y cambiar entre muchos es caro.
- **Thread pool:** en vez de crear y destruir hilos, se mantiene un **conjunto fijo** y las tareas **reutilizan** esos hilos. Es lo que hacen los servidores web por defecto.
- **Tarea (task):** una unidad de trabajo que le entregas al pool. Puede ser un `Future`/`Promise`: la promesa de un resultado que **llegará después**.

**Analogía:** el *pool* es una **plantilla fija de trabajadores** en una empresa. Llegan tareas, se reparten entre los que están libres, y nadie contrata a alguien nuevo por cada pedido.

### Bloqueante vs. no bloqueante: el punto clave

Casi todo depende de **qué hace el hilo mientras espera**:

```mermaid
flowchart TB
  subgraph BLOCK["Bloqueante — hilo por petición"]
    direction LR
    B1["Hilo 1: trabajo"] --> W1["esperando a la base de datos…"] --> R1["respuesta"]
    B2["Hilo 2: trabajo"] --> W2["esperando a la base de datos…"] --> R2["respuesta"]
  end
  subgraph NONBLOCK["No bloqueante — un hilo, bucle de eventos"]
    direction LR
    N1["trabajo 1"] --> N2["trabajo 2"] --> N3["respuesta 1"] --> N4["trabajo 3"] --> N5["respuesta 2"]
  end
```

En el modo bloqueante, cada petición **ocupa un hilo mientras espera**. En el no bloqueante, un solo hilo atiende muchas tareas mientras las demás esperan.

Y por eso conviene distinguir dos tipos de tarea:

```text
CPU-bound: el procesador trabaja al 100%      I/O-bound: el procesador ESPERA
[██████████████████████]                      [███░░░░░░░░░░░░░░░░░░░░░░]
Cifrar, calcular, procesar imágenes          Leer disco, red, base de datos
→ se beneficia de MÁS NÚCLEOS                 → se beneficia de NO BLOQUEAR
```

- **CPU-bound:** si bloqueas o no, da igual: el cuello es la CPU. Más núcleos ayudan.
- **I/O-bound:** el tiempo se va **esperando**. Aquí **no bloquear** es enorme: puedes atender miles de esperas con pocos hilos.

### async/await, corrutinas y el bucle de eventos

- **async/await:** mientras tu código espera una operación lenta, **el hilo queda libre** para atender otra cosa. Cuando la respuesta llega, continúa. El código **se lee** como si fuera secuencial, pero **no bloquea**.
- **Corrutinas / goroutines:** tareas ligerísimas que el lenguaje planifica (no el SO), miles de ellas caben donde cabrían unos pocos hilos.
- **Bucle de eventos (event loop):** un solo hilo que va tomando tareas terminadas y despachando nuevas. Es la base de Node.js y del JavaScript del navegador.

> **Idea clave:** `async` no "crea un hilo nuevo". Casi siempre significa: **suelto el hilo mientras espero**. Es una forma de **concurrencia sin paralelismo**, perfecta para tareas de espera (red, disco, base de datos).

## Programación convencional vs. programación reactiva

- **Convencional (imperativa y bloqueante):** pido el dato, **espero**, y después sigo. Una línea tras otra.
- **Reactiva (no bloqueante, sobre flujos):** le digo al sistema "cuando lleguen los datos, haz esto", y él **reacciona**. El programador describe **flujos** (streams) de eventos y sus reacciones.

```text
CONVENCIONAL (bloqueante)
  var usuario = api.buscar(id);   // el hilo se queda esperando
  var pedidos = api.pedidos(id);  // otra espera
  render(usuario, pedidos);       // recién aquí se sigue

REACTIVA (basada en flujos)
  buscar(id).flatMap(u -> pedidos(u.id))
            .subscribe(r -> render(r));  // "cuando llegue, reacciona"
```

La programación reactiva moderna se apoya en un contrato llamado **Reactive Streams** y en la idea de **backpressure**: el consumidor puede decirle al productor **"ve más despacio, no puedo con tanto"**. Es la diferencia entre reventar bajo carga y degradarse con elegancia.

| Aspecto | Convencional (bloqueante) | Reactiva (no bloqueante) |
| --- | --- | --- |
| **Cómo se lee** | Secuencial, fácil | Encadenada y declarativa |
| **El hilo mientras espera** | Bloqueado | Libre |
| **Aguanta muchas conexiones** | Con muchos hilos (caro) | Con pocos hilos |
| **Depurar** | Más fácil | Más difícil (trazas largas) |
| **Brilla en** | Lógica simple, CPU-bound, CRUD | Alto tráfico de E/S, streaming, tiempo real |
| **Ejemplos** | Java clásico, PHP, Python sincrónico | RxJava, Project Reactor, WebFlux, JavaScript |

> **Idea clave:** la programación reactiva **no es "mejor"** que la convencional. Es una herramienta para un problema concreto: **mucha espera de E/S con muchos usuarios a la vez**. Para una app pequeña puede ser **complejidad innecesaria**.

## Los peligros: condiciones de carrera, bloqueos y estado compartido

- **Condición de carrera (race condition):** dos hilos tocan el mismo dato y el resultado depende del **orden** en que lo hagan. El error clásico: sumar a un contador.

```mermaid
sequenceDiagram
  participant A as Hilo A
  participant C as contador (compartido)
  participant B as Hilo B
  Note over A,B: contador = 0 · dos hilos suman 1 a la vez
  A->>C: lee 0
  B->>C: lee 0
  A->>C: escribe 1
  B->>C: escribe 1
  Note over B,C: Esperado: 2 · Real: 1 (se "perdió" una suma)
```

- **Sección crítica:** el trozo de código que **no** puede ejecutarse a la vez. Se protege con **mutex/locks** (o semáforos).
- **Deadlock (abrazo mortal):** dos hilos se esperan mutuamente y ninguno avanza. El hilo A tiene el recurso 1 y espera el 2; el B tiene el 2 y espera el 1. **Nadie suelta.**
- **Estado compartido mutable:** el verdadero villano. Si puedes, evítalo con **inmutabilidad** o pasando **copias**.

**Analogía:** dos personas quieren escribir en la **misma hoja** a la vez. La **sección crítica** es la regla "solo uno escribe por turno"; el **mutex** es el lápiz único que se van pasando. Y el **deadlock** es cuando cada uno tiene el lápiz de color que el otro necesita y ninguno lo suelta.

> **Idea clave:** cada *lock* que añades resuelve un problema y **crea otro** (esperas, complejidad, posibilidad de deadlock). Por eso la primera estrategia no es "sincronizar mejor", sino **compartir menos**.

## La ley de Amdahl y el mito de "más hilos = más rápido"

**Ley de Amdahl:** la mejora por paralelismo está **limitada por la parte que no puedes paralelizar**. Si el 30% de tu trabajo es secuencial, por muchos núcleos que pongas, tu techo es ~3,3× más rápido.

```text
  2 núcleos → 1,5×       ·       4 núcleos → 2,1×       ·     ∞ núcleos → 3,3×
  (si el 30% es secuencial, el resto no ayuda tanto como parece)
```

Y no todo el costo es la CPU: **coordinar** también cuesta. Crear demasiados hilos, cambiar de contexto en exceso o proteger con *locks* puede hacer que "más concurrencia" sea **más lenta** que lo simple.

> **Idea clave:** la regla no es "usa muchos hilos", sino **"mide dónde está el cuello"**. Si es espera de E/S, no bloquees. Si es CPU, añade núcleos. Si es lógica secuencial, el paralelismo tiene un techo.

## Chuleta: el mapa mental

| Pregunta | Respuesta corta |
| --- | --- |
| ¿Concurrencia y paralelismo son lo mismo? | No. Concurrencia = organizar; paralelismo = ejecutar a la vez |
| ¿Quién reparte el tiempo? | El **planificador** del sistema operativo |
| ¿Qué es más barato: proceso o hilo? | Crear/cambiar **hilo**; pero comparten memoria (riesgo) |
| ¿Qué comparten los hilos? | La **memoria** del proceso |
| ¿Qué determina el paralelismo real? | Los **núcleos** del procesador |
| ¿Por qué compartir estado es lento? | Por la **coherencia de caché** entre núcleos |
| ¿Qué hace `async/await`? | **Suelta el hilo** mientras espera |
| ¿Cuándo brilla lo no bloqueante? | Tareas **I/O-bound** con mucha concurrencia |
| ¿Cuándo brillan más núcleos? | Tareas **CPU-bound** |
| ¿Qué es una condición de carrera? | Resultado que depende del **orden** de acceso |
| ¿Qué es un deadlock? | Dos tareas se esperan y **ninguna avanza** |
| ¿Qué resuelve la programación reactiva? | E/S masiva sin bloquear, con **backpressure** |

## Glosario mínimo

- **Concurrencia:** tratar con varias tareas a la vez (intercaladas).
- **Paralelismo:** ejecutar varias tareas al mismo tiempo (varios núcleos).
- **Proceso:** programa en ejecución, con memoria aislada.
- **Hilo:** unidad de ejecución que comparte la memoria del proceso.
- **Planificador:** parte del SO que reparte el tiempo de CPU.
- **Cambio de contexto:** guardar/cargar el estado de los hilos al alternarlos.
- **Núcleo:** unidad del procesador que ejecuta instrucciones.
- **Caché:** memoria diminuta y rapidísima, cercana al núcleo.
- **Thread pool:** conjunto reutilizable de hilos.
- **CPU-bound / I/O-bound:** tarea limitada por la CPU / por la espera.
- **async/await:** sintaxis para esperar sin bloquear el hilo.
- **Corrutina:** tarea ligera planificada por el lenguaje, no por el SO.
- **Event loop:** bucle que despacha tareas terminadas en un hilo.
- **Condición de carrera:** error por el orden de acceso a datos compartidos.
- **Mutex / lock:** mecanismo que protege una sección crítica.
- **Deadlock:** bloqueo mutuo en el que nadie avanza.
- **Backpressure:** control que ejerce el consumidor sobre el productor.
- **Ley de Amdahl:** límite de la mejora por paralelizar.

## Ejercicios para comprobar lo aprendido

Resuelve cada pregunta eligiendo **una sola opción** (A, B o C). Si aciertas, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> ¿Cuál es la diferencia entre <strong>concurrencia</strong> y <strong>paralelismo</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La concurrencia organiza varias tareas a la vez; el paralelismo las ejecuta al mismo tiempo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Son exactamente lo mismo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La concurrencia es para redes y el paralelismo para discos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>concurrencia</strong> es una forma de <em>estructurar</em> el trabajo (varias tareas "en vuelo"); el <strong>paralelismo</strong> es <em>ejecutarlas de verdad</em> al mismo tiempo, y necesita varios núcleos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> ¿Puede haber <strong>concurrencia sin paralelismo</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Sí: un solo núcleo puede alternar varias tareas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">No: sin paralelismo no hay concurrencia.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Solo si hay diez núcleos o más.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con un solo núcleo puedes <em>alternar</em> tareas: hay concurrencia, pero no paralelismo. El <strong>paralelismo</strong>, en cambio, siempre implica concurrencia.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Quién reparte el tiempo de CPU entre las tareas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">El compilador.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">El planificador del sistema operativo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>planificador</strong> del SO decide qué hilo corre, cuándo, y por cuánto tiempo, repartiendo los núcleos disponibles entre todas las tareas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> ¿Qué <strong>comparten</strong> los hilos de un mismo proceso?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La memoria del proceso (variables, objetos…).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Nada: cada hilo está totalmente aislado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El disco duro del servidor.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los hilos <strong>comparten la memoria</strong> del proceso. Por eso son baratos de crear… y por eso aparecen las condiciones de carrera.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> ¿Por qué cambiar de <strong>proceso</strong> suele ser más costoso que cambiar de hilo?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Porque los procesos usan otro idioma de programación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Porque cada proceso tiene su propia memoria aislada que hay que cambiar.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque los procesos no pueden ejecutarse en paralelo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Al cambiar de proceso hay que cambiar también el <em>espacio de memoria</em> (aislado), lo que cuesta más que alternar hilos que ya comparten memoria.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> ¿Qué es un <strong>cambio de contexto</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Guardar el estado del hilo actual y cargar el del siguiente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Cambiar la contraseña del usuario.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Reiniciar el servidor web.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>cambio de contexto</strong> es guardar los registros y la posición de un hilo, y restaurar los del siguiente. Es rápido, pero <em>no es gratis</em>: demasiados cambios desperdician tiempo.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> Cuando un hilo espera una operación lenta (leer el disco), ¿qué hace el sistema operativo?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Le da más CPU para que termine antes.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Lo pone en espera y le da la CPU a otro.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Apaga el núcleo donde corría.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Mientras espera E/S, el hilo <strong>no necesita CPU</strong>: el SO lo aparta y aprovecha el núcleo en otra tarea. Por eso la máquina sigue respondiendo.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿Qué determina cuántas tareas pueden ejecutarse <strong>de verdad al mismo tiempo</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La cantidad de núcleos del procesador.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">El tamaño del archivo del programa.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La cantidad de líneas de código.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>paralelismo real</strong> lo ponen los <strong>núcleos</strong>. Los hilos son muchos, pero los núcleos son los que ejecutan a la vez.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> ¿Qué es el <strong>hiperhilo</strong> (SMT / Hyper-Threading)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Duplicar exactamente la cantidad de núcleos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que un núcleo físico aparente dos lógicos, sin duplicar el núcleo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un hilo que se ejecuta más rápido que los demás.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>hiperhilo</strong> hace que un núcleo físico atienda <em>dos hilos lógicos</em>. Ayuda a aprovecharlo, pero no es lo mismo que tener el doble de núcleos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> ¿Por qué es más lento que varios núcleos <strong>compartan estado mutable</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Porque el hardware debe mantener coherentes las cachés de cada núcleo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Porque el disco se llena.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque la RAM se apaga.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Cada núcleo tiene <em>su caché</em>; si comparten datos que cambian, hay que sincronizar copias. Menos estado compartido y más <strong>inmutabilidad</strong> = más velocidad.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> ¿Qué es un <strong>thread pool</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un tipo de base de datos en memoria.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Un conjunto fijo de hilos que se reutilizan para las tareas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un depósito de archivos temporales.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>thread pool</strong> evita crear y destruir hilos constantemente: mantiene unos cuantos y las tareas los reutilizan. Es lo que usan casi todos los servidores.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> ¿Qué significa que <strong>async/await</strong> "no bloquea"?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Mientras espera, suelta el hilo para que atienda otra cosa.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Ejecuta el código más rápido que el resto.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Ignora los errores.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con <strong>async/await</strong>, el hilo queda <em>libre</em> durante la espera y retoma al llegar la respuesta. No crea un hilo nuevo: aprovecha mejor el que ya hay.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> ¿Qué es el <strong>bucle de eventos</strong> (event loop)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un calendario de despliegues.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Un bucle que va tomando tareas terminadas y despachando nuevas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El menú principal de la aplicación.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>event loop</strong> es un solo hilo que atiende muchas tareas no bloqueantes a la vez. Es el corazón de JavaScript (navegador y Node.js).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> Una tarea que cifra archivos usa la CPU al 100%. ¿Qué tipo de tarea es y qué la mejora?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">I/O-bound; mejora con async/await.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">CPU-bound; mejora con más núcleos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">I/O-bound; mejora con más contraseñas.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Si la CPU trabaja al 100%, es <strong>CPU-bound</strong>: el camino es <em>paralelizar</em> en más núcleos. El async/await no ayuda aquí, porque no hay espera que aprovechar.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> ¿Qué es una <strong>condición de carrera</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Un error que depende del orden en que dos tareas tocan el mismo dato.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Una carrera entre dos servidores por ver quién responde primero.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un tipo de caché del procesador.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>condición de carrera</strong> ocurre cuando el resultado depende del <em>orden</em> de acceso al estado compartido. El ejemplo clásico es el contador que "pierde" una suma.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> ¿Qué es un <strong>deadlock</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un error de compilación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Dos tareas se esperan mutuamente y ninguna puede avanzar.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Una desconexión de internet.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>deadlock</strong> es el "abrazo mortal": A tiene el recurso 1 y espera el 2, mientras B tiene el 2 y espera el 1. Nadie suelta, nadie avanza.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> ¿Cuál es la mejor primera estrategia contra los problemas de concurrencia?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Compartir menos estado (usar inmutabilidad).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Añadir más locks por todas partes.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Usar un solo hilo siempre, para todo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Cada <em>lock</em> resuelve un problema y crea otro. Lo primero es <strong>compartir menos</strong>: datos inmutables o copias evitan la mayoría de los conflictos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> ¿Qué describe la <strong>programación reactiva</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Pido el dato y el hilo se queda esperando hasta que llegue.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Trabajo sobre flujos de eventos y "reacciono" cuando llegan los datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Ejecuto todo en un solo núcleo con locks.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>reactiva</strong> describe <em>flujos</em> (streams) y sus reacciones, sin bloquear. El código encadena operaciones con operadores como flatMap, map o filter.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> ¿Para qué sirve el <strong>backpressure</strong> en la programación reactiva?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para que el consumidor pida al productor que baje el ritmo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Para cifrar los datos de la red.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para acelerar la CPU al máximo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>backpressure</strong> evita que un productor rápido ahogue a un consumidor lento: el consumidor marca el ritmo. Es clave para no reventar bajo carga.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> Tienes una app pequeña con un CRUD simple. ¿Conviene reescribirla ya en programación reactiva?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Sí: la reactiva siempre es mejor.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">No: sería complejidad innecesaria para un tráfico bajo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Sí, pero solo si usas un solo núcleo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La reactiva <em>brilla</em> con mucha E/S y muchos usuarios simultáneos. Para un CRUD pequeño suele ser <strong>complejidad innecesaria</strong>: la mejor arquitectura es la más simple que resuelva tu problema.</p>
</div>

## Para seguir estudiando

Ya tienes el mapa: concurrencia vs. paralelismo, cómo lo reparte el SO, cómo lo ejecuta la CPU, cómo lo usas desde la aplicación y cuándo conviene lo reactivo. Los siguientes temas naturales:

- **Programación reactiva en la práctica:** operadores de flujos, `Project Reactor` o `RxJava` en Java, `WebFlux` en Spring, observables en JavaScript.
- **Modelo de memoria y atomicidad:** visibilidad, `volatile`, variables atómicas y las reglas que garantizan cuándo un cambio "se ve" desde otro hilo.
- **Bases de datos concurrentes:** transacciones, aislamiento y bloqueos, que siguen las mismas ideas pero a escala de servidor.
- **Métricas y observabilidad:** medir latencia, saturación y errores para encontrar el cuello real antes de optimizar.
- **Arquitectura:** cuándo repartir el trabajo entre procesos y servicios (en vez de hilos) y por qué a veces la respuesta es "otra máquina".

> **Recordatorio final:** no memorices APIs. Quédate con las ideas: **concurrencia organiza, paralelismo ejecuta**, el SO reparte y la CPU ejecuta; **compartir menos** evita casi todos los problemas; y **no bloquees mientras esperas** si tienes mucha E/S. Con eso, cualquier tecnología de hilos, `async` o reactiva que aparezca te resultará reconocible.
