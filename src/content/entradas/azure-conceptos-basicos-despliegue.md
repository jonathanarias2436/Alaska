---
titulo: "Azure para principiantes: autenticación, permisos y servicios para desplegar una aplicación web"
descripcion: "Guía de entrada a Microsoft Azure: cómo se organiza la nube, qué tipos de autenticación existen para gestionar los servicios, cómo funcionan los permisos (RBAC) y qué servicios básicos usar para desplegar frontend, backend, base de datos, cachés, colas y almacenamiento."
area: "desarrollo-web"
categoria: "cloud"
fecha: 2026-12-13
orden: 1
nivel: "principiante"
etiquetas: ["Azure", "cloud", "autenticación", "permisos", "RBAC", "despliegue", "Entra ID"]
destacada: false
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Es un capítulo de entrada a la nube. No hace falta que sepas nada de Azure ni haber desplegado nada antes. La meta es que entiendas <strong>cómo se organiza Azure</strong>, <strong>quién eres</strong> y <strong>qué puedes hacer</strong> dentro de él, y <strong>qué servicios usar</strong> para publicar una aplicación web real. Leé las ideas cortas, quedate con las analogías y resolvé los ejercicios al final.</p>
</div>

Ya tienes una aplicación: un frontend, un backend y una base de datos. Ahora quieres que **esté en internet**, disponible para cualquiera, sin mantener un servidor en tu casa. Para eso existen las nubes, y **Microsoft Azure** es una de las más usadas.

El problema es que Azure tiene cientos de servicios y una jerga que asusta. La buena noticia: para empezar solo necesitas entender **tres cosas** — cómo se organiza, quién eres (autenticación) y qué puedes hacer (permisos) — y luego un **puñado de servicios** que se repiten en casi todas las aplicaciones.

## Qué es Azure y cómo se organiza

**Azure** es un conjunto de **centros de datos** repartidos por el mundo en los que alquilas **cómputo, almacenamiento y servicios**. Tú no compras la máquina: la alquilas por minutos y pagas por lo que usas.

**Analogía:** piensa en Azure como una **ciudad enorme**. Hay edificios por todas partes (los **centros de datos**), cada zona de la ciudad es una **región**, y tú alquilas locales dentro de ella. No necesitas saber cómo funciona la ciudad; solo necesitas saber **en qué zona estás y qué local alquilaste**.

Estas son las piezas con las que se organiza todo:

| Pieza | Qué es | Analogía |
| --- | --- | --- |
| **Cuenta / directorio (Microsoft Entra ID)** | Quién eres y quién pertenece a tu organización | Tu cédula de identidad |
| **Suscripción** | El "contrato de pago": donde se factura todo | La cuenta bancaria |
| **Grupo de recursos** | Una **caja** que agrupa recursos de un mismo proyecto | Una caja etiquetada |
| **Recurso** | Cada servicio concreto (una web, una base de datos…) | Un mueble dentro de la caja |
| **Región** | La zona geográfica donde vive el recurso | La ciudad donde está tu local |

> **Idea clave:** el **grupo de recursos** es tu unidad de trabajo. Si borras el grupo, borras **todo** lo que hay dentro (es su mejor virtud y su mayor peligro). Úsalo para agrupar lo que pertenece a un mismo proyecto.

Así se anidan las piezas, de lo más grande a lo más pequeño:

```text
  Cuenta / directorio (Microsoft Entra ID)   ← quién eres
        │
  Suscripción                                ← dónde se factura
        │
  Grupo de recursos                          ← la "caja" del proyecto
        │
        ├── App Service        (backend)
        ├── Azure SQL          (base de datos)
        └── Cache for Redis    (caché)
```

### Las regiones importan

Cuando creas un recurso, eliges una **región** (por ejemplo, *East US* o *Brazil South*). Importa porque:

- Cuanto más cerca de tus usuarios, **menos latencia** (respuestas más rápidas).
- El **precio** y los **servicios disponibles** cambian de una región a otra.
- Los **datos se quedan** en la región que elijas: hay razones legales para elegirla con cuidado.

**Analogía:** es como abrir tu tienda cerca de tus clientes. Puedes atender a todo el mundo desde un solo local, pero si tus clientes están en otra ciudad, el pedido tardará más en llegar.

## Autenticación: quién eres ante Azure

Antes de tocar nada, Azure necesita saber **quién eres**. Aquí hay dos mundos que conviene no mezclar:

- **Personas:** tú, sentado frente al portal o la terminal.
- **Aplicaciones y servicios:** un programa que necesita hablar con otro servicio de Azure **sin que nadie esté mirando**.

```text
  ¿Quién se autentica?
        │
  ┌─────┴──────────────────────────────┐
  ▼                                    ▼
 PERSONAS                          APLICACIONES
 • Entra ID + contraseña           • Identidad administrada (sin secretos)
 • MFA (2º factor)                 • Entidad de servicio (secreto/cert.)
 • Acceso condicional              • Claves / SAS / API keys
 • Just-in-time (PIM)
```

### Autenticación de personas

- **Cuenta de usuario en Microsoft Entra ID.** Es tu identidad (tu correo institucional o personal). Con ella entras al **portal de Azure**, a la terminal o a las herramientas.
- **MFA (autenticación multifactor).** Además de la contraseña, pide algo más (una app, un código). Aunque alguien robe tu contraseña, sin el segundo factor no entra. **Actívalo siempre.**
- **Acceso condicional.** Reglas del tipo "solo desde ciertos países o dispositivos". Es una capa de la organización.
- **Acceso just-in-time (PIM).** En vez de tener permisos de administrador siempre, se **piden prestados** por unas horas cuando se necesitan. Menos tiempo con poder = menos riesgo.

**Analogía:** la contraseña es **la llave** de tu casa; el MFA es que además te pidan **el documento** en la puerta. Y el acceso just-in-time es que la llave del cuarto de máquinas **solo funcione cuando la pides** y por un rato.

### Autenticación de aplicaciones y servicios

Aquí está el punto donde más tropiezan los principiantes: **una aplicación no puede "escribir una contraseña"**. Necesita una identidad propia:

| Forma | Qué es | Cuándo usarla |
| --- | --- | --- |
| **Identidad administrada (Managed Identity)** | Azure le da identidad al propio recurso; **sin contraseñas que guardar** | **La opción preferida** cuando el recurso vive en Azure |
| **Entidad de servicio (App registration)** | Una "cuenta robot" con contraseña (secreto) o certificado | Automatizaciones, CI/CD, apps fuera de Azure |
| **Clave de acceso / cadena de conexión** | Una contraseña larga del propio servicio (por ejemplo, de una cuenta de almacenamiento) | Pruebas rápidas; evitar en producción |
| **Token SAS (firma de acceso)** | Un permiso **temporal y limitado** sobre un recurso de almacenamiento | Dar acceso puntual a un archivo o carpeta |
| **Clave de API** | Una clave que algunos servicios entregan | Servicios que solo ofrecen ese mecanismo |

> **Idea clave:** lo más limpio es **no guardar secretos**. Por eso existe la **identidad administrada**: el servicio demuestra quién es ante Azure sin que tú copies y pegues una contraseña en ningún lado. Si te ves obligado a usar secretos, guárdalos en **Key Vault**, nunca en el código.

### Herramientas para autenticarte en el día a día

- **Portal web** (`portal.azure.com`): todo con clics. Ideal para aprender.
- **Azure CLI**: la terminal. Empiezas con `az login` y ya estás dentro. **Cloud Shell** es una terminal que vive en el navegador, sin instalar nada.
- **SDKs** (por ejemplo, para Java, .NET, Python o JavaScript): desde tu propio código.

## Permisos: qué puedes hacer (RBAC)

Autenticarte responde **quién eres**. Ahora falta responder **qué puedes hacer**. De eso se encarga **RBAC** (*Role-Based Access Control*: control de acceso basado en roles).

RBAC se entiende con dos preguntas:

- **¿Qué rol?** → el conjunto de permisos. Por ejemplo, *Reader* (solo mirar) o *Contributor* (crear y modificar, pero no dar permisos a otros).
- **¿En qué alcance?** → dónde aplica ese rol.

El **alcance** (scope) va de lo más amplio a lo más pequeño y **se hereda**:

```text
Grupo de administración      ← lo más amplio
└── Suscripción
    └── Grupo de recursos      ← lo más usado para asignar permisos
        └── Recurso (una web, una base de datos…)   ← lo más pequeño
```

Ejemplo: si te doy el rol *Contributor* en un **grupo de recursos**, podrás crear y modificar todo lo que esté dentro, pero **nada** fuera de él.

Algunos roles que verás todo el tiempo:

| Rol | Puede… |
| --- | --- |
| **Reader** | Ver, pero no cambiar nada |
| **Contributor** | Crear y modificar recursos, pero **no** gestionar permisos |
| **Owner** | Todo, **incluido** dar permisos a otros |
| **User Access Administrator** | Gestionar quién tiene qué permiso |

> **Idea clave (mínimo privilegio):** dale a cada persona **solo** los permisos que necesita, y **en el alcance más pequeño** posible. No repartas *Owner* "por si acaso": es la receta para un accidente.

**Analogía:** el rol es **el tipo de llave** y el alcance es **cuántas puertas abre**. La llave de *Reader* abre todas las puertas del edificio, pero **no puedes mover nada**; la de *Contributor*, sí para tu piso. Y *Owner* es el llavero del dueño: abre todo, incluida la caja de las llaves.

> **Nota:** la **identidad administrada** (de la que hablamos antes) también recibe **roles RBAC**. Así un servicio demuestra quién es y, además, queda limitado a lo que le permitiste.

## Los servicios básicos para desplegar una aplicación web

Ahora sí: ¿qué alquilas dentro de Azure para publicar tu aplicación? Casi todas las apps web se ven así:

```text
        Usuarios en internet
                │
        ┌───────▼────────┐
        │    Frontend    │  Static Web Apps / Storage estático
        └───────┬────────┘
                │ llama a la API
        ┌───────▼────────┐
        │    Backend     │  App Service / Container Apps / Functions
        └─┬────┬────┬────┘
          │    │    │
   ┌──────▼─┐ ┌▼──────┐ ┌▼─────────┐
   │  Base  │ │ Caché │ │  Colas / │
   │  datos │ │ Redis │ │ mensajería│
   └────────┘ └───────┘ └──────────┘
          Almacenamiento (archivos, imágenes)
```

### Frontend

Es lo que el navegador carga: HTML, CSS y JavaScript.

- **Azure Static Web Apps:** lo más simple para un sitio estático (Astro, React, Vue…). Trae integración con GitHub y **capa gratuita**. Es la opción natural para empezar.
- **Cuenta de almacenamiento con sitio estático:** publicas los archivos como si fueran blobs y Azure los sirve. Muy barato.
- **Azure Front Door / CDN:** una "puerta" delantera que reparte el contenido desde servidores cercanos al usuario y añade HTTPS, caché y protección. Se pone **delante** del frontend.

> **Idea clave:** si tu sitio es **estático** (no necesita servidor propio), no pagues por una máquina: usa **Static Web Apps** o almacenamiento estático. Es más barato y escala solo.

### Backend

Es donde corre tu código de servidor y vive tu API.

| Servicio | Qué es | Cuándo elegirlo |
| --- | --- | --- |
| **Azure App Service** | Hospedaje de aplicaciones web gestionado (PaaS) | **El más fácil para empezar**: subes tu app y listo |
| **Azure Container Apps** | Corre contenedores sin gestionar servidores | Cuando ya usas Docker y quieres algo simple |
| **Azure Functions** | Código *serverless* que corre ante un evento | Tareas puntuales: procesar un archivo, reaccionar a un mensaje |
| **Azure Container Instances (ACI)** | Un contenedor suelto, sin orquestador | Pruebas rápidas de un contenedor |
| **Azure Kubernetes Service (AKS)** | Kubernetes gestionado | **Avanzado**: para equipos con experiencia |

**Analogía:** el **App Service** es como **alquilar un local ya amoblado** (llegas y trabajas). **Container Apps** es alquilar un local y **traer tus propios muebles** (tu contenedor). **AKS** es **construir y administrar el edificio entero**: potente, pero es otro nivel.

> **Idea clave:** si estás empezando, **App Service** cubre casi todo. No saltes a Kubernetes hasta que de verdad lo necesites.

### Base de datos

Donde vive la información permanente.

- **Azure SQL Database:** base de datos relacional (SQL Server) gestionada. Ideal si vienes de SQL.
- **Azure Database for PostgreSQL / MySQL:** los populares motores de código abierto, gestionados por Azure.
- **Azure Cosmos DB:** base de datos **NoSQL** global, para datos muy distribuidos o esquemas flexibles.

**Analogía:** si los motores (SQL, PostgreSQL, MongoDB) son **el tipo de archivador**, estos servicios son "el mismo archivador, pero **ya instalado y cuidado** por Azure": tú solo guardas y consultas documentos.

### Cachés

Guardan datos temporales para responder **más rápido** y **quitar carga** a la base de datos.

- **Azure Cache for Redis:** el estándar. Guarda en memoria lo que se consulta mucho (por ejemplo, el catálogo de productos).

**Analogía:** es **la bandeja de la mesa** con lo que más usas, en vez de ir cada vez al armario (la base de datos).

### Colas y mensajería

Sirven para que las partes de tu aplicación **trabajen sin bloquearse** entre sí, y para **no perder** trabajo cuando algo falla.

- **Azure Storage Queues:** colas **simples**. Perfectas para empezar.
- **Azure Service Bus:** mensajería **empresarial** (colas y temas, orden, reintentos).
- **Azure Event Grid:** reacciona a **eventos** ("se creó un archivo → haz algo").
- **Azure Event Hubs:** para **grandes volúmenes** de datos en tiempo real (telemetría, clics).

**Analogía:** una **cola** es la **cinta de un supermercado**: el cajero no atiende a todos a la vez; van pasando de a uno. Si aparece más gente, la cinta se llena, pero **nadie pierde su turno**.

> **Idea clave:** una cola **desacopla**. El backend no espera a que termine una tarea lenta: **deja el mensaje** en la cola y un worker lo procesa después. Así tu API responde rápido.

### Almacenamiento

Para guardar **archivos**: fotos, videos, documentos, respaldos.

- **Azure Storage (Blob):** almacenamiento de **objetos** (los "archivos" sueltos). El más usado.
- **Azure Files:** carpetas compartidas por red (SMB), como un disco en red.
- **Azure Disks:** discos para las máquinas virtuales.

**Analogía:** el *Blob* es **el depósito** de cajas; lo usas para lo que no cabe (ni debe caber) en la base de datos.

### Servicios transversales que casi siempre necesitas

- **Azure Key Vault:** la **caja fuerte** de secretos, contraseñas y certificados.
- **Azure Monitor + Application Insights:** **ver** qué pasa (errores, velocidad, uso).
- **Azure Container Registry (ACR):** tu **almacén privado de imágenes** Docker.
- **Azure Service Bus / Storage** (ya vistos): también son "transversales" según lo que necesites.

### Chuleta: ¿qué servicio uso para…?

| Necesito… | Servicio típico |
| --- | --- |
| Publicar un sitio estático | **Static Web Apps** |
| Correr mi API / app web | **App Service** |
| Correr contenedores sin líos | **Container Apps** |
| Tareas puntuales sin servidor | **Functions** |
| Base de datos relacional | **Azure SQL** / **PostgreSQL** |
| Base de datos NoSQL | **Cosmos DB** |
| Acelerar consultas | **Azure Cache for Redis** |
| Desacoplar con mensajes | **Storage Queues** / **Service Bus** |
| Guardar archivos | **Storage (Blob)** |
| Guardar secretos | **Key Vault** |
| Ver errores y métricas | **Monitor / Application Insights** |

## Cómo se conecta todo (un ejemplo concreto)

Imagina una tienda pequeña. Podría verse así:

1. El **frontend** vive en **Static Web Apps** y se sirve con **Front Door** delante.
2. El **backend (API)** corre en **App Service**.
3. La **base de datos** es **Azure SQL**.
4. Las consultas repetidas se cachean en **Azure Cache for Redis**.
5. Cuando alguien compra, la confirmación (correo, factura) va a una **cola** en **Storage Queues**; un **worker** la procesa sin hacer esperar al usuario.
6. Las **imágenes** de los productos viven en **Storage (Blob)**.
7. Los **secretos** (la contraseña de la base de datos) están en **Key Vault**.
8. Todo se **observa** con **Application Insights**.
9. El **App Service** entra a la base de datos y a Key Vault usando su **identidad administrada**, sin contraseñas guardadas.

Ese último punto es el más importante, y se ve así:

```text
  App Service ──identidad administrada──▶ Entra ID   (obtiene un token)
        │                                     │
        │  usa el token                       │
        ▼                                     ▼
  ┌───────────────┐                     ┌───────────────┐
  │  Key Vault    │                     │  Azure SQL    │
  └───────────────┘                     └───────────────┘
     Nada de contraseñas guardadas en el código ni en la configuración.
```

> **Idea clave:** fíjate en el patrón: el **App Service** es el corazón; **todo lo demás son dependencias** que enchufa. Empezar simple (App Service + una base de datos) y **añadir piezas solo cuando hacen falta** es exactamente la actitud correcta.

## Red y seguridad básica

No necesitas ser experto, pero conviene que conozcas cuatro ideas:

- **HTTPS siempre.** Los servicios gestionados te dan un **certificado** gratis; el tráfico debe ir cifrado.
- **Red virtual (VNet):** una red privada donde viven tus recursos. Permite que unos hablen con otros **sin salir a internet**.
- **Puntos de conexión privados (Private Endpoint):** exponer un servicio (como la base de datos) **solo** dentro de tu red, nunca a internet.
- **Firewall y grupos de seguridad (NSG):** reglas que deciden **qué tráfico entra y sale**.

**Analogía:** la VNet es **el edificio privado**; los puntos de conexión privados son que el cuarto de servidores **no tenga puerta a la calle**, solo pasillos internos. Menos puertas al mundo = menos formas de entrar.

## Costos: que no te sorprenda la factura

En Azure pagas por **lo que usas**, y eso es una ventaja… hasta que se te olvida apagar algo.

- **Cuenta gratuita:** incluye un crédito inicial y varios servicios con **capa siempre gratuita**. Perfecta para aprender.
- **Elige capas pequeñas:** casi todo servicio tiene una versión básica (B1, *Basic*…) suficiente para practicar.
- **Apaga lo que no uses:** una máquina encendida gasta aunque nadie la visite. Borra los recursos de prueba.
- **Presupuestos y alertas:** en **Cost Management** puedes fijar un **presupuesto** y recibir aviso al acercarte. Configúralo el primer día.
- **Etiquetas (tags):** ponle una etiqueta a cada grupo de recursos (por ejemplo, `proyecto=alaska`) para saber **quién gasta qué**.

**Analogía:** es como la luz de la casa. No es que la electricidad sea mala: es que **dejar todo encendido** cuesta. Apaga lo que no usas y revisa el contador (el presupuesto).

## Consideraciones para quien empieza

- **Empieza pequeño.** Un App Service y una base de datos bastan para tu primera app. Agrega caché, colas o Front Door **cuando aparezca la necesidad**.
- **Nunca guardes secretos en el código.** Ni contraseñas, ni claves, ni cadenas de conexión. Usa **Key Vault** e **identidad administrada**.
- **MFA desde el primer minuto**, y reparte permisos con **mínimo privilegio** (RBAC).
- **Ponle un presupuesto y etiquetas** desde el día uno.
- **Elige la región** pensando en tus usuarios y en las normas de datos de tu país.
- **Un grupo de recursos por proyecto.** Así "borrar el proyecto" es borrar **un** grupo, no cazar recursos sueltos.
- **Activa el monitoreo (Application Insights)** desde el inicio: sin visibilidad, depurar en producción es adivinar.
- **Ojo con el borrado en cascada:** borrar un grupo de recursos borra **todo** lo que hay dentro.
- **No confundas "funciona" con "está listo".** Respaldos, certificados HTTPS y alertas hacen parte del despliegue, no son un extra.

> **Idea clave:** la nube no es difícil por sus servicios, sino por sus **decisiones**: quién eres, qué puedes hacer y cuánto pagas. Domina esas tres y el resto son detalles que se aprenden sobre la marcha.

## Chuleta final: el mapa mental

| Pregunta | En Azure se responde con… |
| --- | --- |
| ¿Quién eres (persona)? | **Microsoft Entra ID** + **MFA** |
| ¿Quién es tu aplicación? | **Identidad administrada** (o entidad de servicio) |
| ¿Qué puedes hacer? | **RBAC**: rol + alcance |
| ¿Qué alquilo y dónde? | Suscripción → **grupo de recursos** → recurso, en una **región** |
| ¿Dónde va mi web? | **App Service** o **Static Web Apps** |
| ¿Dónde va mi base de datos? | **Azure SQL** / **PostgreSQL** / **Cosmos DB** |
| ¿Cómo la hago rápida? | **Azure Cache for Redis** + **Front Door** |
| ¿Cómo la desacoplo? | **Storage Queues** / **Service Bus** |
| ¿Dónde guardo archivos? | **Storage (Blob)** |
| ¿Dónde guardo secretos? | **Key Vault** |

## Glosario mínimo

- **Región:** zona geográfica donde viven tus recursos.
- **Suscripción:** el contrato de pago donde se factura el uso.
- **Grupo de recursos:** caja que agrupa recursos de un mismo proyecto.
- **Microsoft Entra ID:** el servicio de identidad de Azure (antes Azure AD).
- **MFA:** segundo factor de autenticación además de la contraseña.
- **RBAC:** permisos según **rol** y **alcance**.
- **Alcance (scope):** dónde aplica un permiso (grupo de recursos, suscripción, recurso).
- **Identidad administrada:** identidad que Azure le da a un recurso, **sin secretos**.
- **Entidad de servicio:** identidad de una aplicación, con secreto o certificado.
- **Token SAS:** permiso temporal y limitado sobre un recurso de almacenamiento.
- **PaaS:** plataforma gestionada (App Service); tú solo subes tu aplicación.
- **Serverless:** ejecutas código sin gestionar servidores (Functions).
- **Key Vault:** caja fuerte de secretos y certificados.
- **Blob:** archivo/objeto guardado en Azure Storage.
- **Cola:** mecanismo para procesar tareas de forma desacoplada.
- **Latencia:** tiempo que tarda una respuesta en llegar.

## Ejercicios para comprobar lo aprendido

Resuelve cada pregunta eligiendo **una sola opción** (A, B o C). Si aciertas, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> ¿Qué es una <strong>región</strong> en Azure?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Un tipo de base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Una zona geográfica donde viven tus recursos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El nombre de tu suscripción.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>región</strong> es la zona geográfica (por ejemplo, East US). Elegirla bien afecta la <em>latencia</em>, el precio y hasta las normas sobre dónde pueden estar tus datos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> ¿Para qué sirve un <strong>grupo de recursos</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para agrupar en una "caja" los recursos de un mismo proyecto.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Para pagar menos por los servicios.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para guardar las contraseñas de la base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>grupo de recursos</strong> agrupa lo que pertenece a un proyecto. Ojo: borrarlo borra <em>todo</em> lo que hay dentro, para bien y para mal.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Cuál es la diferencia entre <strong>autenticación</strong> y <strong>autorización</strong> (permisos)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Son sinónimos: significan lo mismo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">La autenticación dice quién eres; la autorización, qué puedes hacer.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La autenticación es para personas y la autorización para bases de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Primero Azure verifica <em>quién eres</em> (autenticación) y luego decide <em>qué puedes hacer</em> (autorización, con RBAC). Son dos pasos distintos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> ¿Qué servicio gestiona las <strong>identidades</strong> en Azure?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Azure SQL Database.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Microsoft Entra ID.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Azure Monitor.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>Microsoft Entra ID</strong> (antes Azure AD) es el directorio de identidades: quién pertenece a tu organización y con qué cuenta entra.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> ¿Para qué sirve el <strong>MFA</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para que la aplicación cargue más rápido.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para pedir, además de la contraseña, un segundo factor de verificación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para comprimir los archivos guardados.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>MFA</strong> añade un segundo factor. Aunque alguien robe tu contraseña, sin el segundo factor no entra. Actívalo siempre.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> ¿Cuál es la forma <strong>más recomendada</strong> para que un servicio de Azure se autentique ante otro?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Escribir la contraseña en el código.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Compartir la cuenta personal de un administrador.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">Usar una identidad administrada, sin guardar secretos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>identidad administrada</strong> le da identidad al propio recurso: demuestra quién es ante Azure <em>sin contraseñas que guardar</em>. Es la opción más segura y limpia.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> ¿Qué es una <strong>entidad de servicio</strong> (service principal)?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Una identidad de aplicación, con secreto o certificado, para automatizaciones.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Un tipo de base de datos relacional.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Una región especial de Azure.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>entidad de servicio</strong> es la "cuenta robot" de una aplicación. Sirve para CI/CD o apps fuera de Azure. Si puedes, prefiere la <em>identidad administrada</em>, que evita los secretos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿Para qué sirve un <strong>token SAS</strong> en el almacenamiento?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para cifrar la base de datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para dar un permiso temporal y limitado sobre un recurso.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para reiniciar el servidor web.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Un <strong>token SAS</strong> otorga acceso <em>limitado en tiempo y alcance</em> (por ejemplo, leer un archivo por una hora), sin entregar la clave completa de la cuenta.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> En <strong>RBAC</strong>, ¿qué dos cosas definen juntas un permiso?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Un rol y un alcance (dónde aplica).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Un usuario y una contraseña.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Una región y una suscripción de pago.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>Rol</strong> (qué permisos) + <strong>alcance</strong> (dónde). Por eso puedes dar <em>Contributor</em> solo en un grupo de recursos y no en toda la suscripción.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> ¿Qué diferencia hay entre los roles <strong>Reader</strong> y <strong>Contributor</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Contributor solo lee y Reader puede modificar.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Reader solo mira; Contributor puede crear y modificar recursos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Son iguales, solo cambia el color en el portal.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>Reader</strong> es solo lectura; <strong>Contributor</strong> crea y modifica recursos, pero <em>no</em> gestiona permisos de otros (para eso está <em>Owner</em>).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> ¿Qué significa el principio de <strong>mínimo privilegio</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Dar a cada quien solo los permisos que necesita, en el alcance más pequeño.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Dar permisos de Owner a todo el equipo para ir más rápido.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No dar permisos a nadie nunca.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>mínimo privilegio</strong> reduce el daño de un error o de una cuenta comprometida. Repartir <em>Owner</em> "por si acaso" es justo lo contrario.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> Tienes un sitio <strong>estático</strong> (Astro, React…). ¿Cuál es el servicio más simple para publicarlo?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Azure Kubernetes Service (AKS).</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Azure Static Web Apps.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Azure SQL Database.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Para contenido <strong>estático</strong>, <em>Static Web Apps</em> es lo más fácil: integra GitHub, trae capa gratuita y no necesitas máquinas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> ¿Cuál es el servicio más <strong>fácil</strong> para hospedar una API escrita en tu lenguaje favorito?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Azure App Service.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Azure Cosmos DB.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Azure Cache for Redis.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>App Service</strong> es un PaaS: subes tu aplicación y Azure se encarga del servidor. Es la opción natural para empezar con un backend.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> ¿Para qué sirve <strong>Azure Cache for Redis</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Para guardar los archivos e imágenes de la app.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Para guardar en memoria datos muy consultados y responder más rápido.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para enviar correos electrónicos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una <strong>caché</strong> guarda lo que más se usa para no ir a la base de datos cada vez. Es la "bandeja de la mesa" en vez del armario.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> ¿Para qué sirve una <strong>cola</strong> como Azure Storage Queues o Service Bus?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para procesar tareas de forma desacoplada, sin bloquear la respuesta al usuario.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Para dar formato al frontend.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para autenticar a los usuarios con MFA.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>cola</strong> guarda el mensaje y un worker lo procesa después. Así tu API responde rápido en vez de esperar una tarea lenta.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> Necesitas guardar <strong>fotos y documentos</strong> de tus usuarios. ¿Qué servicio encaja mejor?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Azure SQL Database.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Azure Storage (Blob).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Azure Cache for Redis.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los <strong>archivos</strong> van a <em>Storage (Blob)</em>, no a la base de datos. La base de datos guarda la <em>referencia</em> al archivo, no el archivo entero.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> ¿Dónde deberías guardar las <strong>contraseñas y claves</strong> de tu aplicación?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">En el código fuente, así están a mano.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">En un archivo de texto dentro del repositorio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">C</span><span class="quiz__texto">En Azure Key Vault (o, mejor aún, evitarlas con identidad administrada).</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Los secretos nunca van en el código. Lo ideal es <em>no tenerlos</em> (identidad administrada); si son inevitables, van a <strong>Key Vault</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> ¿Para qué sirven <strong>Azure Monitor</strong> y <strong>Application Insights</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para ver errores, métricas y rendimiento de la aplicación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Para compilar el frontend.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Para crear usuarios en Entra ID.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>Monitor</strong> y <strong>Application Insights</strong> te dan visibilidad: sin ellos, depurar en producción es adivinar a ciegas.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> Estás aprendiendo y quieres <strong>evitar sustos en la factura</strong>. ¿Qué haces?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Nada: en la nube nunca se paga.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Fijar un presupuesto con alertas, usar capas pequeñas y apagar lo que no usas.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Crear todos los servicios posibles "para practicar".</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> En Azure pagas por uso. <strong>Presupuesto + alertas</strong>, capas básicas y apagar/borrar lo que no usas son el seguro contra facturas sorpresa.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> Vas a empezar tu <strong>primera aplicación</strong> en Azure. ¿Cuál es la actitud más sensata?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Montar ya Kubernetes, microservicios, caché y colas, todo el primer día.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Empezar con App Service y una base de datos, y añadir piezas cuando de verdad se necesiten.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No usar la nube: siempre es demasiado complicada.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La mejor arquitectura es <strong>la más simple que resuelva tu problema hoy</strong>. Empieza pequeño y crece cuando aparezca la necesidad real, no antes.</p>
</div>

## Para seguir estudiando

Ya tienes el mapa mental de Azure: cómo se organiza, quién eres, qué puedes hacer y qué servicios usar. El siguiente paso natural es profundizar en las piezas que aquí solo rozamos:

- **DevOps y CI/CD:** conectar tu repositorio de GitHub con App Service o Static Web Apps para desplegar automáticamente en cada cambio.
- **Seguridad:** gestionar secretos, certificados y redes privadas con más detalle.
- **Backend y APIs:** cómo estructurar el servicio que vas a desplegar.
- **Arquitectura:** cuándo pasar de un monolito a varios servicios y cómo repartir responsabilidades.

> **Recordatorio final:** no te preocupes por memorizar los nombres de los servicios (cambian y aparecen nuevos cada año). Quédate con **las ideas**: una identidad para personas y otra para aplicaciones, permisos con rol y alcance, y un puñado de servicios como bloques que enchufas cuando hacen falta. Con eso, cualquier nube te resultará familiar.
