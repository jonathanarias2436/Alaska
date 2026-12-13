---
titulo: "Excel: atajos, fórmulas esenciales y métodos para dominar la hoja de cálculo"
descripcion: "Del atajo de teclado a la fórmula y al método: SUMA, SI, BUSCARV y compañía con ejemplos, más las técnicas clave (bloquear celdas, listas, macros y más)."
area: "concursos-publicos"
categoria: "informatica-general"
fecha: 2026-12-13
orden: 3
nivel: "intermedio"
etiquetas: ["Excel", "fórmulas", "atajos", "hoja de cálculo"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Esta es la entrada más completa del bloque de ofimática y tiene <strong>tres partes</strong>: primero los <strong>atajos</strong> (la velocidad), después las <strong>fórmulas</strong> (el cálculo) y al final los <strong>métodos</strong> (las técnicas de trabajo). Si recién arrancás, leé las tres partes seguidas; si ya tenés experiencia, andá directo a la tabla de fórmulas, que es la más pedida en exámenes.</p>
</div>

Microsoft Excel no es "una tabla para escribir números". Es una **máquina de cálculo**: metés datos por un lado, la instruís con fórmulas y te devuelve resultados que se actualizan solos. Dominarlo son tres capas: **velocidad** (atajos), **cálculo** (fórmulas) y **técnica** (métodos).

## La idea central: la hoja de cálculo es el taller del artesano

Imagina un **taller de carpintería**. En las paredes hay **cajones etiquetados** (A1, B2, C3): cada cajón es una celda y su etiqueta es la dirección. Dentro de los cajones guardás materiales: números, textos, fechas. En el centro del taller están las **máquinas**: esas son las **fórmulas**, que toman materiales de varios cajones y los combinan (suman, promedian, comparan). Y tu conjunto de **técnicas** para trabajar ordenado —bloquear, ordenar, importar— son los **métodos**.

> **Idea clave:** toda fórmula de Excel arranca con el signo **`=`**. Ese "=" es la orden que le dice al programa "no escribas esto tal cual: **calculalo**".

## Parte 1 — Los atajos: las herramientas a mano

### Celdas y edición

| Atajo | Acción |
| --- | --- |
| **F2** | Entrar en modo de edición de la celda activa |
| **Alt + Entrar** | Insertar un salto de línea dentro de una celda |
| **Ctrl + Entrar** | Rellenar todo el rango seleccionado con la entrada actual |
| **Suprimir** | Borrar el contenido de una celda |
| **Retroceso** | Borrar el contenido y entrar en modo de edición |
| **Ctrl + Suprimir** | Borrar el texto hasta el final de la línea |
| **Ctrl + , (coma)** | Insertar la fecha actual |
| **Ctrl + : (dos puntos)** | Insertar la hora actual |
| **Ctrl + ' (apóstrofo)** | Copiar el **valor** de la celda de arriba |
| **Ctrl + " (comillas)** | Copiar la **fórmula** de la celda de arriba |
| **Ctrl + Alt + K** | Insertar un hipervínculo |

### Navegación y selección

| Atajo | Acción |
| --- | --- |
| **F5 / Ctrl + I** | Abrir el cuadro **Ir a** |
| **Ctrl + Inicio / Ctrl + Fin** | Inicio de la hoja / última celda usada |
| **Ctrl + Flechas** | Ir al extremo del área de datos |
| **Ctrl + RePág / Ctrl + AvPág** | Ir a la hoja anterior / siguiente |
| **Ctrl + Tabulador** | Ir al siguiente libro abierto |
| **Ctrl + E** | Seleccionar **todas las celdas** de la hoja |
| **Mayús + Espacio** | Seleccionar la **fila** actual |
| **Ctrl + Espacio** | Seleccionar la **columna** actual |
| **Ctrl + Mayús + Flechas** | Extender la selección a la última celda no vacía |
| **Ctrl + Mayús + \*** | Seleccionar el área actual alrededor de la celda activa |

### Formato

| Atajo | Acción |
| --- | --- |
| **Ctrl + 1** | Abrir **Formato de celdas** |
| **Ctrl + N / Ctrl + K / Ctrl + S** | Negrita / cursiva / subrayado |
| **Ctrl + 5** | Tachado |
| **Ctrl + Mayús + !** | Formato Número con dos decimales |
| **Ctrl + Mayús + $** | Formato Moneda con dos decimales |
| **Ctrl + Mayús + %** | Formato Porcentaje sin decimales |
| **Ctrl + Mayús + #** | Formato Fecha (día, mes y año) |
| **Ctrl + Mayús + :** | Formato Hora |

### Hojas, datos y cálculo

| Atajo | Acción |
| --- | --- |
| **Mayús + F11** | Insertar una hoja de cálculo nueva |
| **Mayús + F3** | Abrir **Insertar función** |
| **Alt + =** | Insertar **autosuma** |
| **Alt + Abajo** | Abrir una **lista de validación** de datos |
| **Ctrl + T** | Crear una tabla |
| **Ctrl + Mayús + L** | Activar o desactivar filtros en un rango |
| **Ctrl + Mayús + Entrar** | Ingresar una **fórmula matricial** |
| **F4** | Repetir la última acción |
| **F9** | Recalcular las fórmulas de la hoja |
| **Alt + F1** | Crear un gráfico incrustado con el rango actual |
| **F11** | Crear una hoja de gráfico con el rango seleccionado |

> **Idea clave:** tres atajos que valen oro: **F2** (editar sin borrar), **F4** (repetir la última acción) y **Alt + =** (autosuma). Con esos tres resolvés la mitad del trabajo diario.

## Parte 2 — Las fórmulas: la materia prima que se transforma

Cada fórmula toma datos (sus **argumentos**) y devuelve un resultado. Mirá la tabla: la columna "para qué sirve" y un ejemplo listo para copiar.

| Fórmula | Para qué sirve | Ejemplo |
| --- | --- | --- |
| **SUMA** | Suma los valores de celdas o de un rango. | `=SUMA(A1:A50)` |
| **PROMEDIO** | Devuelve la media aritmética de un rango. | `=PROMEDIO(A2:B2)` |
| **MAX** | Devuelve el **mayor** valor de un conjunto. | `=MAX(A2:C8)` |
| **MIN** | Devuelve el **menor** valor de un conjunto. | `=MIN(A2,B4,C3,29)` |
| **SI** | Devuelve un resultado u otro según una condición. | `=SI(B2="Madrid","España","Otro país")` |
| **SI.ERROR** | Evita errores como `#¡DIV/0!` mostrando un valor alternativo. | `=SI.ERROR(MAX(A2:A3)/MIN(C3:F9),"Ha habido un error")` |
| **CONTARA** | Cuenta celdas **no vacías** (incluye texto y números). | `=CONTARA(A:A)` |
| **CONTAR.SI** | Cuenta las celdas que cumplen un criterio. | `=CONTAR.SI(C2:C,"Pepe")` |
| **SUMAR.SI** | Suma solo los valores que cumplen un criterio. | `=SUMAR.SI(B2:B50;"Madrid";C2:C50)` |
| **BUSCARV / BUSCARX** | Busca un valor en una columna y devuelve un dato de otra columna de la misma fila. | `=BUSCARV(A2;B2:D100;3;FALSO)` |
| **DIAS** | Calcula los días de diferencia entre dos fechas. | `=DIAS("2/2/2018",B2)` |
| **AHORA** | Devuelve la fecha y hora actual, que se actualiza sola. | `=AHORA()` |
| **CONCATENAR** | Junta varios textos en uno (celdas individuales, no rangos). | `=CONCATENAR(A1;A2;A5;B9)` |
| **HIPERVINCULO** | Crea un enlace con un texto distinto. | `=HIPERVINCULO("http://www.google.com","Visita Google")` |
| **TRANSPONER** | Cambia filas por columnas (fórmula matricial). | `{=TRANSPONER(A1:C20)}` |
| **ALEATORIO.ENTRE** | Genera un número aleatorio entre dos valores. | `=ALEATORIO.ENTRE(1;10)` |

### Cómo leer las fórmulas más potentes

- **SI (condicional):** es como un semáforo. Su forma es `=SI(condición, valor si se cumple, valor si no)`. Ejemplo típico: mostrar "APROBADO" si la nota supera 5 y "SUSPENDIDO" si no.
- **SI.ERROR:** el "paracaídas". Envolvé una operación riesgosa (una división, por ejemplo) y decile qué mostrar si falla. Evita que un error se propague en cadena.
- **CONTARA vs. CONTAR.SI:** `CONTARA` cuenta todo lo que no esté vacío; `CONTAR.SI` es más exigente y solo cuenta lo que cumple una **condición**.
- **SUMAR.SI:** el hermano mayor de `CONTAR.SI`. Suma los valores de una columna solo cuando su criterio asociado se cumple (por ejemplo, sumar ventas de "Madrid").
- **BUSCARV / BUSCARX:** la fórmula estrella. `BUSCARV` busca en la **primera columna** de un rango y trae el dato de otra columna; `BUSCARX` es la versión moderna (Microsoft 365), más flexible y sin las limitaciones de dirección.
- **TRANSPONER:** gira la tabla 90°. Ojo: es una **fórmula matricial**, así que hay que confirmarla con **Ctrl + Mayús + Entrar** y la selección destino debe tener las filas y columnas invertidas respecto de la original.

> **Idea clave:** las fórmulas se **copian** como se copia cualquier cosa. Si te equivocás en una, corregí la original y volvé a copiarla; el resto se recalcula solo.

## Parte 3 — Los métodos: técnicas de taller

Acá están las tareas "de verdad", las que hacen que una hoja sirva para trabajar.

| Método | Pasos esenciales |
| --- | --- |
| **Resaltar duplicados** | Seleccioná filas o columnas → Inicio → Formato condicional → Reglas para resaltar celdas → **Valores duplicados** → Aceptar. |
| **Importar datos de otras fuentes** | Nueva hoja en blanco → pestaña **Datos** → **Obtener datos** → elegí la fuente (PDF, HTML, XML, CSV, JSON, OData…). |
| **Bloquear celdas** | Seleccioná las celdas → clic derecho → Formato de celdas → **Proteger** → tildá **Bloqueado** → Aceptar. |
| **Ordenar alfabéticamente** | Seleccioná las celdas → Inicio → Ordenar y filtrar → **A de la Z** o **Z de la A**; si querés mantener la relación entre celdas, elegí "Ampliar la selección". |
| **Borde diagonal** | Seleccioná la celda → Inicio → flecha del botón **Bordes** → **Más bordes** → en la previsualización, clic en la mitad de la celda. |
| **Cambiar filas por columnas** | Seleccioná todo → **Ctrl + C** → en celda vacía, clic derecho → **Pegado especial** → **Transponer**. |
| **Pegado especial: solo valores** | Con **Ctrl + Alt + V** abrís Pegado especial; elegí pegar **solo el valor**, sin fórmulas ni formato. |
| **Lista desplegable** | Seleccioná una celda → pestaña **Datos** → **Validación de datos** → **Lista** → escribí los elementos separados por **punto y coma (;)**, sin espacios. |
| **Macros** | Vista → **Macros** → **Grabar macro** → nombre y atajo → Aceptar → hacé las acciones → **Detener macro**. Se repiten con el atajo. |
| **Proteger con contraseña** | Archivo → **Contraseñas** → elegí contraseña de **apertura** (para abrir) o de **escritura** (para editar). |

**Dos joyas para no perderse.** El **Pegado especial solo valores** convierte una fórmula en su resultado fijo, ideal para "congelar" cifras antes de enviar. Y las **listas desplegables** evitan errores de tipeo: en lugar de escribir cualquier cosa, el usuario elige de una lista cerrada.

> **Idea clave:** si repetís siempre los mismos pasos en Excel, no los hagas a mano: grabá una **macro**. Excel "toma nota" de lo que hacés mientras grabás y lo repite cuando ejecutás el atajo.

## Glosario mínimo

- **Celda:** cada casillero de la hoja, identificado por su dirección (columna + fila, por ejemplo A1).
- **Rango:** conjunto de celdas (A1:A50) tratadas como una unidad.
- **Fórmula:** instrucción que empieza con `=` y devuelve un resultado calculado.
- **Argumento:** cada dato que le pasás a una fórmula (celdas, valores, criterios).
- **Fórmula matricial:** fórmula que opera sobre varios valores a la vez y se confirma con Ctrl + Mayús + Entrar.
- **Pegado especial:** pegado que permite elegir qué pegar (solo valores, solo formato, transpuesto, etc.).
- **Validación de datos:** regla que restringe lo que se puede escribir en una celda (por ejemplo, una lista).
- **Macro:** secuencia de acciones grabada que se reproduce automáticamente.
- **Filtro:** herramienta que muestra solo las filas que cumplen un criterio.

## Ejercicios para comprobar lo aprendido

Resolvé cada pregunta eligiendo **una sola opción** (A, B o C). Si acertás, aparece la **justificación**.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> Querés buscar un código en una columna y traer automáticamente su precio desde otra columna. ¿Qué fórmula usás?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">BUSCARV (o BUSCARX en su versión moderna).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">CONCATENAR.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">CONTARA.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>BUSCARV</em> busca un valor en la primera columna del rango y devuelve un dato de otra columna de la misma fila, por ejemplo <em>=BUSCARV(A2;B2:D100;3;FALSO)</em>. <em>BUSCARX</em> es su versión más flexible.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> Una división te devuelve el error <strong>#¡DIV/0!</strong>. ¿Qué fórmula te permite mostrar un mensaje alternativo en vez del error?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">SI</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">SI.ERROR</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">ALEATORIO.ENTRE</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>SI.ERROR</em> es el paracaídas: le das la operación y el valor a devolver si falla, por ejemplo <em>=SI.ERROR(A1/B1;"error")</em>. Así un error no se propaga en cadena.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Cuál es la diferencia entre <strong>CONTARA</strong> y <strong>CONTAR.SI</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Son lo mismo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">CONTARA cuenta todas las celdas no vacías; CONTAR.SI solo las que cumplen un criterio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">CONTARA suma y CONTAR.SI resta.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>CONTARA</em> cuenta todo lo que no esté vacío (números o texto); <em>CONTAR.SI</em> aplica una condición, por ejemplo <em>=CONTAR.SI(C2:C;"Pepe")</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> Tenés una celda con una <strong>fórmula</strong> pero solo querés copiar su <strong>resultado</strong>, sin la fórmula ni el formato. ¿Qué usás?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Ctrl + C y Ctrl + V normales.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Pegado especial, eligiendo "solo valores".</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Alt + = (autosuma).</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <em>Pegado especial</em> (Ctrl + Alt + V) permite pegar solo el valor, sin fórmulas ni formato. Es la forma de "congelar" un resultado.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> Necesitás que en una celda solo se puedan escribir determinados valores, elegidos de una lista cerrada. ¿Qué método aplicás?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Validación de datos, opción Lista, con los elementos separados por punto y coma.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Formato condicional → Valores duplicados.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Proteger el documento con contraseña.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <em>Validación de datos</em> con la opción <em>Lista</em> crea la lista desplegable: seleccionás la celda, vas a Datos → Validación de datos → Lista y escribís los elementos separados por <em>punto y coma</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> ¿Para qué sirve una <strong>macro</strong> en Excel?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para buscar valores duplicados automáticamente.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para grabar acciones repetitivas y repetirlas después con un atajo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para cambiar el color de las celdas según su valor.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una <em>macro</em> graba lo que hacés y lo reproduce cuando la ejecutás. Se crea en Vista → Macros → Grabar macro, y se repite con el atajo que le asignes.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> ¿Qué fórmula <strong>genera un número al azar</strong> entre dos valores?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">AHORA()</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">DIAS()</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">ALEATORIO.ENTRE(1;10)</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <em>ALEATORIO.ENTRE(menor; mayor)</em> genera un número aleatorio entre los dos valores y cambia cada vez que se recalcula la hoja. <em>AHORA()</em> da la fecha/hora y <em>DIAS</em> calcula diferencias de fechas.</p>
</div>

## Para seguir estudiando

- **Word:** el compañero de fórmula para redactar informes con los resultados de Excel.
- **Power BI:** la herramienta de Business Intelligence de Microsoft para convertir datos en dashboards.
- **Power Automate:** automatizar tareas entre Excel, correo y otras apps sin programar.
- **Aplicaciones de Microsoft 365:** dónde encaja Excel dentro del ecosistema completo.

> **Recordatorio final:** grabate el taller del artesano: **celdas** (cajones etiquetados), **fórmulas** (máquinas que calculan) y **métodos** (técnicas). Si te quedás con seis fórmulas —SUMA, SI, SI.ERROR, CONTAR.SI, SUMAR.SI y BUSCARV— cubrís la mayoría de las preguntas y del trabajo real.
