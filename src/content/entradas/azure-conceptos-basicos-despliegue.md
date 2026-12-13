---
titulo: "Azure para principiantes: autenticación, permisos y servicios para desplegar una aplicación web"
descripcion: "Guía de estudio de Microsoft Azure: cómo se organiza, la diferencia entre autenticación y autorización, las identidades de Microsoft Entra ID (App Registration, Service Principal y Managed Identity), los permisos con Azure RBAC y los servicios para desplegar frontend, backend, base de datos, cachés, colas y almacenamiento, con escenarios reales."
area: "desarrollo-web"
categoria: "cloud"
fecha: 2026-12-13
orden: 1
nivel: "principiante"
etiquetas: ["Azure", "cloud", "Microsoft Entra ID", "autenticación", "autorización", "RBAC", "Service Principal", "Managed Identity", "Key Vault", "despliegue"]
destacada: true
---

<div class="banner">
  <h2>Cómo leer esta entrada</h2>
  <p>Está pensada como un capítulo de libro: primero la idea sencilla, después el detalle técnico. No necesitas saber nada de Azure para empezar. Al terminar deberías poder <strong>leer una configuración real de Azure</strong>, entender <strong>qué identidad usa una aplicación</strong> y deducir <strong>por qué tiene o no acceso</strong> a un recurso. Leé las analogías, mirá los diagramas y resolvé los ejercicios y las preguntas de repaso del final.</p>
</div>

Imagina que tu aplicación ya funciona: un frontend, un backend en Spring Boot y una base de datos. Ahora quieres que **esté en internet** y que varios servicios se hablen entre sí: la API lee un secreto de un almacén, consulta la base de datos, guarda imágenes… Todo eso implica **seguridad**: quién es cada pieza y qué puede hacer.

Ahí es donde mucha gente se pierde. Azure tiene cientos de servicios y una jerga —*tenant*, *subscription*, *service principal*, *managed identity*, *RBAC*— que aparece mezclada. Esta entrada ordena esos conceptos alrededor de tres preguntas:

| Pregunta | Concepto | Dónde se responde |
| --- | --- | --- |
| ¿Cómo se organiza Azure? | Cuenta, suscripción, grupo de recursos, recurso, región | Organización de Azure |
| ¿Quién eres? | **Autenticación** (identidades de Microsoft Entra ID) | Identidades |
| ¿Qué puedes hacer? | **Autorización** (Azure RBAC) | Permisos |

> **Idea clave:** en Azure, casi todo problema de acceso se responde con la misma frase: **"¿qué identidad está usando esta aplicación y qué rol tiene, y en qué alcance?"**. Si aprendes a responderla, sabrás interpretar cualquier configuración.

## Cómo se organiza Azure

**Azure** es un conjunto de **centros de datos** repartidos por el mundo donde alquilas cómputo, almacenamiento y servicios. No compras la máquina: la alquilas por minutos y pagas por lo que usas.

**Analogía:** Azure es una **ciudad enorme**. Hay edificios por todas partes (los centros de datos), cada zona es una **región**, y tú alquilas locales. No necesitas entender la ciudad completa; solo saber **en qué zona estás** y **qué local alquilaste**.

Todo se anida así, de lo más grande a lo más pequeño:

```mermaid
graph TD
  T["Cuenta y directorio (Microsoft Entra ID)"] --> S["Suscripción (donde se factura)"]
  S --> RG["Grupo de recursos (la caja del proyecto)"]
  RG --> R1["App Service (backend)"]
  RG --> R2["Azure SQL (base de datos)"]
  RG --> R3["Azure Cache for Redis (caché)"]
```

| Pieza | Qué es | Analogía |
| --- | --- | --- |
| **Cuenta / directorio (Microsoft Entra ID)** | Quién eres y quién pertenece a tu organización | Tu cédula de identidad |
| **Suscripción** | El "contrato de pago": donde se factura todo | La cuenta bancaria |
| **Grupo de recursos** | Una caja que agrupa recursos de un mismo proyecto | Una caja etiquetada |
| **Recurso** | Cada servicio concreto (una web, una base de datos…) | Un mueble dentro de la caja |
| **Región** | La zona geográfica donde vive el recurso | La ciudad del local |

> **Idea clave:** el **grupo de recursos** es tu unidad de trabajo. Si lo borras, borras **todo** lo que hay dentro: es su mejor virtud y su mayor peligro. Úsalo para agrupar lo que pertenece al mismo proyecto.

### Las regiones importan

Cuando creas un recurso eliges una **región** (por ejemplo, *East US* o *Brazil South*). Importa porque cuanto más cerca de tus usuarios, **menos latencia** (respuestas más rápidas); el **precio** y los **servicios disponibles** cambian entre regiones; y los **datos se quedan** en la región elegida, lo que tiene implicaciones legales.

## Autenticación y autorización: dos pasos distintos

Antes de hablar de identidades, hay que separar dos palabras que se confunden todo el tiempo:

- **Autenticación (¿quién eres?):** verificar una identidad. Ejemplo: el App Service presenta un token y Entra ID confirma que ese token es válido.
- **Autorización (¿qué puedes hacer?):** decidir si esa identidad, ya autenticada, tiene permiso para la acción concreta. Ejemplo: ¿puede leer el secreto de Key Vault?

**Analogía:** entrar a un edificio. La **autenticación** es pasar el control de la puerta y que te dejen entrar. La **autorización** es saber qué puertas puedes abrir **por dentro**. Puedes estar dentro (autenticado) y no poder entrar al cuarto de servidores (sin autorización).

Esto se ve en los dos errores clásicos de HTTP:

| Código | Significa | Ejemplo |
| --- | --- | --- |
| **401 Unauthorized** | No estoy autenticado: el token falta, es inválido o expiró | El token no se envió o ya venció |
| **403 Forbidden** | Estoy autenticado, pero **no tengo permiso** | Token válido, pero sin el rol necesario |

> **Idea clave:** **autenticación correcta no implica autorización**. Que una aplicación obtenga un token válido solo significa que Entra ID la reconoce; todavía falta que tenga el permiso (el rol) sobre el recurso.

## Identidades en Microsoft Entra ID

**Microsoft Entra ID** (antes Azure Active Directory) es el servicio de identidad de Azure: el **directorio** que contiene todas las identidades. La documentación habla de dos grandes familias:

```mermaid
graph LR
  ID["Microsoft Entra ID (directorio)"] --> H["Identidades humanas (usuarios)"]
  ID --> NH["Identidades no humanas (workload identities)"]
  NH --> AP["Aplicaciones (App Registration)"]
  NH --> SP["Service Principals"]
  NH --> MI["Managed Identities"]
```

A las identidades no humanas se les llama **workload identities**: son las que usan las aplicaciones y los servicios cuando **no hay una persona** detrás.

### App Registration, Application Object y Service Principal

Este es el punto que más confunde. Vamos por partes, con la **secuencia** ¿Qué es? → ¿Qué problema resuelve? → ¿Cómo se relaciona?

- **¿Qué es una App Registration?** Es la acción de **registrar tu aplicación** en un directorio de Entra ID. Al registrarla, le dices a Entra ID: "esta aplicación existe, va a querer pedir tokens y va a querer acceder a recursos". Es el paso inicial.
- **¿Qué es un Application Object?** Es el **objeto global** que se crea al registrar la aplicación. Vive en el **tenant de origen** (el *home tenant*, donde se registró) y funciona como **plantilla**. Es único en el mundo: tu aplicación tiene **un solo** application object.
- **¿Qué es un Service Principal?** Es la **representación local** de esa aplicación **dentro de un tenant** concreto. Es el "carné" que le permite a la aplicación autenticarse y ser autorizada en **ese** directorio.

**La relación (clave para no confundirlos):**

```mermaid
graph TD
  APP["Application Object (tenant de origen)"] --> S1["Service Principal (tenant de origen)"]
  APP --> S2["Service Principal (tenant del cliente A)"]
  APP --> S3["Service Principal (tenant del cliente B)"]
```

El application object es la **clase**; el service principal es la **instancia** en cada tenant. Por eso tienen una relación **uno a muchos**: **un** application object, **muchos** service principals (uno por cada directorio donde se use la aplicación).

**¿Qué ocurre si la aplicación es multi-tenant?** El application object sigue siendo **uno solo** (en el tenant de origen), pero se crea **un service principal en cada tenant** donde un usuario o administrador la consiente. Cada uno representa el uso de la app en ese directorio, con sus propios permisos.

| Aspecto | Application Object | Service Principal |
| --- | --- | --- |
| **Alcance** | Global (tenant de origen) | Local (un tenant concreto) |
| **Cantidad** | Uno por aplicación | Uno por tenant donde se usa |
| **Rol** | Plantilla / definición | Instancia que puede autenticarse aquí |
| **Dónde se ve** | *App registrations* | *Enterprise applications* |

> **Qué corregimos respecto a la versión anterior:** se decía "entidad de servicio (App registration)" como si fueran lo mismo. No lo son: la **App Registration** es el registro y produce el **application object**; el **service principal** es su representación local en un tenant. Son conceptos **relacionados pero distintos**.

#### Los identificadores: no los confundas

Cada elemento tiene su propio identificador. Equivocarlos es una fuente común de errores:

| Identificador | Qué identifica | Dónde se usa |
| --- | --- | --- |
| **Application (client) ID** | El **application object** (tu app). Es la parte pública | Configurar inicio de sesión, pedir tokens, definir audiencia |
| **Directory (tenant) ID** | El **directorio** de Entra ID donde vive el registro | Construir la URL de autorización / descubrir metadatos |
| **Object ID** | El **service principal** (o cualquier objeto) **en ese tenant** | Asignar roles por nombre exacto, automatizaciones |
| **Client Secret** | Una **contraseña** asociada al application object | Autenticarse como la aplicación… **evítalo si puedes** |

La confusión típica: el **Application ID** y el **Object ID** son **dos cosas distintas**. El primero identifica la plantilla (la app); el segundo identifica su representación local (el service principal). Y el **client secret** es una credencial: si se filtra, cualquiera puede hacerse pasar por la aplicación. Su alternativa moderna y sin secretos es la **identidad administrada** o la **federación de identidad**.

### Managed Identity (identidad administrada)

**¿Qué es?** Una **identidad administrada** es una identidad que Azure le asigna **a un recurso de Azure** (una VM, un App Service, un clúster de AKS…) para que ese recurso pueda autenticarse ante otros servicios **sin que nadie guarde una contraseña**.

**¿Qué problema resuelve?** El manejo manual de *secretos, contraseñas y certificados* es una fuente conocida de incidentes. Una managed identity **elimina la necesidad de administrar credenciales**: no hay contraseña que copiar, rotar ni filtrar.

**¿Cómo se relaciona con Entra ID?** Cuando habilitas una managed identity, Entra ID crea un **service principal de tipo especial** que la representa. Es un detalle importante:

- Una managed identity **es** un service principal (lo representa en el directorio), **pero no tiene un application object** asociado.
- Ese service principal representa la identidad, **se le pueden asignar roles (RBAC)**, y **no puede editarse directamente** (la gestiona Azure).

```mermaid
graph LR
  R["Recurso de Azure (App Service)"] --> MI["Managed Identity (identidad administrada)"]
  MI --> SP["Service Principal de tipo especial en Entra ID"]
  SP --> RBAC["Asignaciones de rol (RBAC)"]
```

**¿Cómo obtiene un token?** El código de tu aplicación usa la **librería de identidad** (por ejemplo, `Azure.Identity` o **MSAL**) para pedir un token a Entra ID. Esa petición **no lleva secreto**: se autentica según **dónde se está ejecutando** el código (el entorno del recurso). En términos prácticos, tu app dice "dame un token para este servicio" y la plataforma lo entrega, porque Azure sabe qué identidad corresponde a ese recurso.

Esto se ve muy claro en Spring Boot con `Azure.Identity`: en vez de poner una contraseña, usas un `DefaultAzureCredential`, que detecta el entorno y usa la managed identity si está disponible.

#### Las dos variantes

```mermaid
graph TD
  SA["System-assigned: vive y muere con el recurso"] --> SA1["Un recurso = una identidad"]
  UA["User-assigned: recurso independiente y reutilizable"] --> UA1["Una identidad = varios recursos"]
```

**System-assigned (asignada por el sistema):**

- **Cómo se crea:** se **habilita directamente en el recurso** (por ejemplo, en el App Service).
- **A qué queda asociada:** a **ese** recurso, y solo a ese. **No se puede compartir.**
- **Qué pasa al eliminar el recurso:** la identidad **se elimina con él**. Su ciclo de vida es el del recurso.
- **Cuándo conviene:** cuando **un solo recurso** necesita su propia identidad y quieres simplicidad.

**User-assigned (asignada por el usuario):**

- **Cómo se crea:** es un **recurso de Azure independiente**, creado aparte.
- **Cómo se asocia:** se **asigna a uno o varios** recursos (varios App Services pueden usar la misma).
- **Qué pasa al eliminar un recurso:** la identidad **no se elimina**; solo deja de estar asociada a ese recurso. Sobrevive porque tiene vida propia.
- **Cuándo conviene:** cuando **varios recursos** deben compartir identidad, o cuando quieres permisos **estables** aunque los recursos se reciclen. Microsoft la recomienda como opción preferida para muchos escenarios.

| Criterio | System-assigned | User-assigned |
| --- | --- | --- |
| **Creación** | Junto al recurso | Recurso independiente |
| **Ciclo de vida** | El del recurso (se borra con él) | Independiente (se borra aparte) |
| **Compartir** | No (un solo recurso) | Sí (varios recursos) |
| **Escenario típico** | Una app con su propia identidad | Varios recursos con la misma identidad |

## El flujo completo de autenticación y autorización

Ahora la parte que hace "clic". Cuando una aplicación necesita acceder a un servicio de Azure, ocurre esto:

```mermaid
sequenceDiagram
  participant APP as Aplicacion (App Service)
  participant EID as Microsoft Entra ID
  participant SVC as Servicio de destino (Key Vault)
  APP->>EID: 1. Solicita un token con su identidad
  EID-->>APP: 2. Emite el token (firmado, con claims)
  APP->>SVC: 3. Presenta el token al servicio
  SVC->>EID: 4. Valida firma, emisor y audiencia
  SVC->>SVC: 5. Evalua los permisos (RBAC) de la identidad
  SVC-->>APP: 6a. 200 OK con el recurso (si tiene permiso)
  SVC-->>APP: 6b. 403 Forbidden (si no tiene permiso)
```

En palabras, los mismos pasos:

1. **La aplicación necesita acceder a un recurso.** La API quiere leer un secreto.
2. **La aplicación utiliza una identidad.** Su service principal (managed identity o app registration).
3. **Solicita un token a Entra ID**, indicando para qué servicio lo quiere.
4. **Entra ID emite el token**: un documento **firmado** que dice quién es y para qué sirve.
5. **La aplicación presenta el token** al servicio de destino (Key Vault).
6. **El servicio valida el token:** firma, emisor y **audiencia**.
7. **Se evalúan los permisos de la identidad** (RBAC) y, si aplica, sus condiciones.
8. **Se permite o se rechaza** la operación.

### ¿Qué contiene un token?

Un token es un documento firmado (típicamente un JWT) con **claims**: pares de "dato → valor" que describen la identidad. Los más importantes:

| Claim | Qué representa |
| --- | --- |
| **aud** (audience) | **Para quién** es válido el token (la audiencia) |
| **iss** (issuer) | Quién lo emitió (Entra ID) |
| **sub** (subject) | El sujeto del token (la identidad) |
| **oid** | El **Object ID** de la identidad en el tenant |
| **tid** | El **Tenant ID** (directorio) |
| **appid** | El **Application (client) ID** |
| **roles** | Roles de **aplicación** concedidos |
| **scp** | Scopes **delegados** (cuando actúa en nombre de un usuario) |
| **exp** | Cuándo **expira** |

El **audience (aud)** merece un párrafo: es la **audiencia** para la que el token fue emitido. Un token para Key Vault solo sirve para Key Vault; si lo presentas a otro servicio, este lo **rechazará** porque el `aud` no coincide. Es una barrera de seguridad: evita que un token válido para un servicio se use en otro.

> **Idea clave:** obtener un token **válido** **no** significa tener **permiso**. La validación del token responde "esta identidad es real y el token es para mí"; los permisos (RBAC) responden "esta identidad puede hacer **esta** acción". Son dos comprobaciones separadas, y fallan distinto (401 vs 403).

## Azure RBAC: cómo se conceden los permisos

**Azure RBAC** (control de acceso basado en roles) es el sistema de **autorización** de Azure. Se construye sobre **asignaciones de rol**, y una asignación tiene **tres elementos**:

```mermaid
graph LR
  P["Security principal (usuario, grupo, service principal o managed identity)"] --> RA["Role assignment"]
  R["Role definition (por ejemplo, Reader o Contributor)"] --> RA
  SC["Scope (suscripción, grupo de recursos o recurso)"] --> RA
  RA --> ACC["Acceso permitido en ese alcance"]
```

- **Security principal:** quién pide acceso. Puede ser un **usuario, grupo, service principal o managed identity**.
- **Role definition (rol):** qué permisos. Es una lista de acciones (leer, escribir, borrar…).
- **Scope (alcance):** **dónde** aplica. Es el conjunto de recursos.

**¿Cómo se relaciona con Entra ID?** Entra ID **autentica** (responde quién eres) y RBAC **autoriza** (responde qué puedes hacer). Los *principals* sobre los que se asignan roles son identidades de Entra ID.

**El alcance se hereda**, de lo más amplio a lo más concreto:

```mermaid
graph TD
  MG["Grupo de administración (opcional)"] --> SUB["Suscripción"]
  SUB --> RG["Grupo de recursos"]
  RG --> RES["Recurso individual"]
```

Algunos roles incorporados que verás siempre:

| Rol | Puede… |
| --- | --- |
| **Reader** | Ver, pero no cambiar nada |
| **Contributor** | Crear y modificar recursos… **pero no** gestionar permisos |
| **Owner** | Todo, **incluido** dar permisos a otros |
| **User Access Administrator** | Gestionar quién tiene qué permiso |

El modelo es **aditivo**: tus permisos efectivos son la **suma** de tus asignaciones. Si tienes *Contributor* en la suscripción y *Reader* en un grupo de recursos, el resultado es *Contributor* en todo: la segunda no aporta nada.

### Administración de recursos vs. acceso a los datos (¡ojo aquí!)

Este es el matiz que más se pasa por alto. RBAC distingue dos planos:

- **Plano de control (management):** administrar el **recurso** (crear, configurar, borrar). Son las **Actions**.
- **Plano de datos (data):** leer o escribir **los datos dentro** del recurso. Son las **DataActions**.

Entra ID calcula los permisos efectivos por separado:

```text
Actions     - NotActions     = permisos de administracion efectivos
DataActions - NotDataActions = permisos de acceso a datos efectivos
```

**Consecuencia práctica:** ser **Contributor de un Key Vault NO** te permite leer los secretos. Para eso necesitas un rol de **datos**, como *Key Vault Secrets User*. Lo mismo con Storage: *Contributor* administra la cuenta, pero leer blobs requiere un rol como *Storage Blob Data Reader*.

**Analogía:** *Contributor* te deja ser el **administrador del edificio**: puedes abrir y cerrar puertas, cambiar cerraduras… pero **no** te deja leer los **documentos** de la caja fuerte. Para eso hace falta otra llave, la de los datos.

Tres ejemplos para fijar la idea:

| Quiero… | Identidad | Rol y alcance |
| --- | --- | --- |
| Leer secretos de un Key Vault | Managed identity de la API | *Key Vault Secrets User* **en ese Key Vault** |
| Consultar una base de datos | Managed identity de la API | Rol que otorgue acceso al servidor/base |
| Administrar todos los recursos de una suscripción | Una persona | *Contributor* **en la suscripción** |

> **Idea clave (mínimo privilegio):** da a cada identidad **solo** los permisos que necesita, y en el **alcance más pequeño** posible. No repartas *Owner* "por si acaso". Y recuerda: los permisos de **administración** y de **datos** son distintos.

## Escenarios prácticos: Service Principal y Managed Identity en acción

Con estas piezas ya puedes leer configuraciones reales. Veamos cuatro escenarios muy típicos.

### Escenario 1: una API en App Service que lee un secreto de Key Vault

Una aplicación **Spring Boot** desplegada en **Azure App Service** necesita leer un secreto de **Azure Key Vault**. Paso a paso:

1. **Qué identidad usa:** una **managed identity** habilitada en el App Service.
2. **Cómo se habilita:** en el App Service, activas la identidad (system-assigned) o le asignas una user-assigned.
3. **Cómo obtiene el token:** el código usa `Azure.Identity` (por ejemplo, `DefaultAzureCredential`); la petición se autentica por el entorno, **sin secretos**.
4. **Qué hace Entra ID:** valida la identidad del recurso y **emite un token** cuya audiencia es Key Vault.
5. **Cómo llega el token a Key Vault:** tu código pide el secreto a Key Vault y adjunta el token.
6. **Cómo se decide si puede:** Key Vault valida el token y evalúa la **asignación de rol** de esa identidad.
7. **Si no tiene permisos:** responde **403**. Aunque el token sea válido, falta el rol de datos (*Key Vault Secrets User*).

```mermaid
sequenceDiagram
  participant APP as App Service Spring Boot
  participant EID as Microsoft Entra ID
  participant KV as Azure Key Vault
  APP->>EID: 1. Pide token para Key Vault
  EID-->>APP: 2. Token con audiencia de Key Vault
  APP->>KV: 3. Solicita el secreto con el token
  KV->>KV: 4. Valida el token y evalua RBAC
  KV-->>APP: 5. Devuelve el secreto (o 403 si falta el rol)
```

### Escenario 2: dos aplicaciones necesitan el mismo Key Vault

Dos aplicaciones en **App Services distintos** necesitan el mismo Key Vault. Tienes dos caminos:

```mermaid
graph LR
  A1["App Service A"] --> SA["System-assigned de A"]
  A2["App Service B"] --> SB["System-assigned de B"]
  SA --> KV1["Key Vault (dos roles separados)"]
  SB --> KV1
```

- **Dos system-assigned:** cada app tiene su identidad y **cada una** recibe el rol sobre el Key Vault. Son **dos identidades** que administrar por separado.

```mermaid
graph LR
  B1["App Service A"] --> UA["Una user-assigned compartida"]
  B2["App Service B"] --> UA
  UA --> KV2["Key Vault (un solo rol)"]
```

- **Una user-assigned compartida:** **una sola** identidad asignada a ambas apps y **una sola** asignación de rol.

**Consecuencias de cada decisión:** la user-assigned **simplifica** (un solo rol, una sola identidad) y **mantiene permisos estables** aunque reemplaces las apps; su costo es que las apps **comparten** identidad (los registros de auditoría no distinguen cuál de las dos actuó). Las system-assigned **separan** la responsabilidad, a cambio de **más configuraciones** y de perder la identidad si borras el recurso.

### Escenario 3: una aplicación que vive fuera de Azure

Una aplicación en un servidor privado (o en AWS) necesita acceder a Key Vault. Aquí una **managed identity de un recurso Azure no aplica**, porque no hay un recurso Azure al que asociarla. Alternativas:

- **Service principal con certificado:** registras la aplicación, le asocias un **certificado** y la app se autentica con él (mejor que un client secret, pero hay que gestionarlo).
- **Federación de identidad (workload identity federation):** la plataforma externa (por ejemplo, el clúster de Kubernetes o el proveedor cloud) emite un token propio y **Entra ID confía** en ese emisor. Así la app obtiene tokens **sin secreto de larga duración**.

### Escenario 4: un pipeline de CI/CD

Un pipeline de **GitHub Actions** necesita desplegar en Azure. En vez de guardar una contraseña, se usa un **service principal** con **Workload Identity Federation**:

```mermaid
graph LR
  GH["GitHub Actions"] -->|token OIDC del pipeline| EID["Microsoft Entra ID"]
  EID -->|confia en GitHub| SP["Service Principal (app registration)"]
  SP --> AZ["Despliega en Azure"]
```

- **Cómo se autentica:** GitHub emite un **token OIDC** para cada ejecución; Entra ID lo acepta porque existe una **credencial federada** que confía en ese repositorio/rama.
- **Por qué evita secretos de larga duración:** **no hay** client secret almacenado. Si no hay contraseña que guardar, no hay contraseña que robar ni que rotar. Es hoy la forma recomendada de autenticar pipelines.

## Servicios de Azure para desplegar una aplicación web

Ahora, ¿qué alquilas para publicar la app? Casi todas se ven así:

```mermaid
graph TD
  U["Usuarios en internet"] --> FD["Front Door / CDN"]
  FD --> SWA["Static Web Apps (frontend)"]
  FD --> APP["App Service (API backend)"]
  APP --> SQL["Azure SQL (base de datos)"]
  APP --> REDIS["Azure Cache for Redis (caché)"]
  APP --> Q["Storage Queues (cola)"]
  APP --> BLOB["Storage Blob (imagenes)"]
  APP --> KV["Key Vault (secretos)"]
  APP --> AI["Application Insights (observabilidad)"]
  Q --> W["Worker (procesa la cola)"]
```

### Frontend

- **Azure Static Web Apps:** lo más simple para un sitio estático (Astro, React, Vue…). Integra GitHub y tiene capa gratuita.
- **Cuenta de almacenamiento con sitio estático:** publicas los archivos y Azure los sirve. Muy económico.
- **Azure Front Door / CDN:** una "puerta" delantera que reparte el contenido desde servidores cercanos y añade HTTPS, caché y protección.

### Backend

| Servicio | Qué es | Cuándo elegirlo |
| --- | --- | --- |
| **Azure App Service** | Hospedaje web gestionado (PaaS) | **El más fácil para empezar** |
| **Azure Container Apps** | Corre contenedores sin gestionar servidores | Cuando ya usas Docker |
| **Azure Functions** | Código serverless ante un evento | Tareas puntuales |
| **Azure Container Instances (ACI)** | Un contenedor suelto | Pruebas rápidas |
| **Azure Kubernetes Service (AKS)** | Kubernetes gestionado | **Avanzado**, equipos con experiencia |

### Base de datos

- **Azure SQL Database:** relacional (SQL Server) gestionada.
- **Azure Database for PostgreSQL / MySQL:** motores de código abierto gestionados.
- **Azure Cosmos DB:** NoSQL global, para datos muy distribuidos o esquemas flexibles.

### Cachés

- **Azure Cache for Redis:** guarda en memoria lo que se consulta mucho, para responder más rápido y quitar carga a la base de datos.

### Mensajería y eventos

- **Azure Storage Queues:** colas simples, perfectas para empezar.
- **Azure Service Bus:** mensajería empresarial (colas y temas, orden, reintentos).
- **Azure Event Grid:** reacciona a **eventos** ("se creó un archivo → haz algo").
- **Azure Event Hubs:** grandes volúmenes de datos en tiempo real (telemetría).

### Almacenamiento

- **Azure Storage (Blob):** objetos y archivos (fotos, documentos). El más usado.
- **Azure Files:** carpetas compartidas por red (SMB).
- **Azure Disks:** discos para máquinas virtuales.

### Key Vault, monitorización y registro de contenedores

- **Azure Key Vault:** la caja fuerte de **secretos, claves y certificados**. Se accede con **roles de datos**, no basta con administrar el recurso.
- **Azure Monitor + Application Insights:** ver errores, métricas y rendimiento.
- **Azure Container Registry (ACR):** tu almacén privado de imágenes Docker.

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

## Red, seguridad y costos

### Red y seguridad básica

- **HTTPS siempre:** los servicios gestionados dan certificado; el tráfico debe ir cifrado.
- **Red virtual (VNet):** red privada donde viven tus recursos, para que hablen entre sí sin salir a internet.
- **Puntos de conexión privados (Private Endpoint):** exponer un servicio (como la base de datos) **solo** dentro de tu red.
- **Firewall y grupos de seguridad (NSG):** reglas de qué tráfico entra y sale.

### Costos

- **Cuenta gratuita:** crédito inicial y varios servicios con capa siempre gratuita.
- **Capas pequeñas:** casi todo tiene versión básica suficiente para practicar.
- **Apaga lo que no uses:** un recurso encendido gasta aunque nadie lo visite.
- **Presupuesto y alertas:** fíjalos el primer día en **Cost Management**.
- **Etiquetas (tags):** ponle etiqueta a cada grupo de recursos (por ejemplo, proyecto=alaska) para saber quién gasta qué.

## Errores y confusiones frecuentes

- **Confundir App Registration con Service Principal.** No son lo mismo: la primera produce el *application object* (plantilla global); el segundo es su representación local en un tenant.
- **Confundir Application ID con Object ID.** El primero identifica la app; el segundo, al service principal en ese directorio.
- **Creer que *Contributor* da acceso a los datos.** Los permisos de **administración** y de **datos** son distintos.
- **Guardar secretos en el código.** Usa managed identity y, si es inevitable, Key Vault.
- **Confundir autenticación con autorización.** Un token válido no implica permiso.
- **Creer que una managed identity sirve fuera de Azure.** Para fuera de Azure: service principal con certificado o federación de identidad.
- **Usar client secrets en pipelines.** Prefiere **Workload Identity Federation** para no guardar secretos de larga duración.
- **Repartir *Owner* "por si acaso".** Aplica mínimo privilegio.

## Chuleta final: el mapa mental

| Pregunta | Respuesta corta |
| --- | --- |
| ¿Cómo se organiza Azure? | Cuenta → suscripción → grupo de recursos → recurso, en una región |
| ¿Quién eres? | Autenticación, con identidades de **Microsoft Entra ID** |
| ¿Qué puedes hacer? | Autorización, con **Azure RBAC** (principal + rol + scope) |
| Identidad de personas | Usuario de Entra ID + MFA, Conditional Access, PIM |
| Identidad de aplicaciones (Azure) | **Managed identity** (system o user-assigned) |
| Identidad de aplicaciones (fuera de Azure) | **Service principal** (certificado o federación) |
| Plantilla vs instancia | **Application object** vs **Service principal** |
| ¿Managed identity tiene application object? | **No**: es un service principal de tipo especial |
| ¿Un token válido basta? | **No**: falta el permiso (rol) → si no, 403 |
| Permisos de datos vs administración | **DataActions** vs **Actions** (son planos distintos) |
| Pipeline sin secretos | **Workload Identity Federation** |

## Glosario mínimo

- **Tenant (directorio):** instancia de Microsoft Entra ID; el "contenedor" de identidades.
- **Suscripción:** contrato de pago donde se factura el uso.
- **Grupo de recursos:** caja que agrupa recursos de un mismo proyecto.
- **Región:** zona geográfica donde viven los recursos.
- **Autenticación:** verificar quién eres.
- **Autorización:** decidir qué puedes hacer.
- **Microsoft Entra ID:** servicio de identidad de Azure (antes Azure AD).
- **Workload identity:** identidad no humana (app, service principal, managed identity).
- **App Registration:** registro de una aplicación en Entra ID.
- **Application Object:** objeto global (plantilla) creado al registrar la app.
- **Service Principal:** representación local de una app en un tenant.
- **Managed Identity:** identidad que Azure asigna a un recurso, sin secretos.
- **System-assigned / User-assigned:** variantes de managed identity (ciclo de vida atado al recurso / independiente).
- **Token:** documento firmado con claims que acredita una identidad.
- **Claim:** dato dentro del token (aud, iss, oid, tid, roles…).
- **Audience (aud):** para qué servicio es válido el token.
- **Azure RBAC:** sistema de autorización por roles.
- **Role assignment:** unir principal + rol + alcance.
- **Scope:** dónde aplica un permiso.
- **DataActions vs Actions:** permisos sobre los datos vs sobre la administración del recurso.
- **Key Vault:** caja fuerte de secretos y certificados.
- **Workload Identity Federation:** autenticación sin secretos confiando en un emisor externo.

## Ejercicios para comprobar lo aprendido

Resuelve cada pregunta eligiendo **una sola opción** (A, B o C). Si aciertas, aparece la **justificación** para reforzar el porqué.

<div class="quiz">
<p class="quiz__pregunta"><strong>1.</strong> ¿Cuál es la diferencia entre <strong>autenticación</strong> y <strong>autorización</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Son sinónimos: significan lo mismo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Autenticación dice quién eres; autorización, qué puedes hacer.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La autenticación es para bases de datos y la autorización para la web.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Primero Entra ID verifica <em>quién eres</em> (autenticación) y luego se decide <em>qué puedes hacer</em> (autorización, con RBAC). Son dos pasos separados que fallan distinto (401 vs 403).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>2.</strong> ¿Qué es un <strong>service principal</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La representación local de una aplicación dentro de un tenant.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">El usuario administrador de la suscripción.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un tipo de base de datos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>service principal</strong> es el "carné" de la aplicación <em>en un tenant concreto</em>. Es lo que le permite autenticarse y ser autorizada en ese directorio.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>3.</strong> ¿Qué relación existe entre el <strong>application object</strong> y los <strong>service principals</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Uno a uno: siempre hay exactamente uno de cada.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Uno a muchos: un application object y varios service principals (uno por tenant).</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Ninguna: son independientes.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El application object es la <em>plantilla</em> (única); se crea un service principal <strong>en cada tenant</strong> donde se usa la app. De ahí la relación uno a muchos.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>4.</strong> Si tu aplicación es <strong>multi-tenant</strong>, ¿qué ocurre con los objetos?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Hay un solo application object y un service principal en cada tenant.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Hay un application object por cada tenant.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No se crean service principals.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>application object</strong> sigue siendo único (en el tenant de origen), pero se crea un <strong>service principal</strong> en cada tenant donde la app se usa o se consiente.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>5.</strong> ¿Qué identifica el <strong>Application (client) ID</strong> y qué el <strong>Object ID</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Nada distinto: son el mismo número.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">El Application ID identifica la app; el Object ID, el service principal en un tenant.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El Application ID identifica al usuario y el Object ID al grupo.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Son <em>dos cosas distintas</em>: el <strong>Application ID</strong> identifica la plantilla (la app) y el <strong>Object ID</strong> identifica su representación local (el service principal) en ese directorio.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>6.</strong> ¿Para qué sirve el <strong>Directory (tenant) ID</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Identificar el directorio de Entra ID donde vive el registro.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Identificar la base de datos de la aplicación.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Identificar la región donde se despliega la app.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>Tenant ID</strong> identifica el <em>directorio</em> (tenant) de Entra ID. Se usa, por ejemplo, para construir la URL de autorización y descubrir los metadatos del emisor.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>7.</strong> ¿Por qué conviene <strong>evitar los client secrets</strong> cuando sea posible?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Porque hacen que la aplicación sea más lenta.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Porque son credenciales que hay que guardar, rotar y proteger de filtraciones.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque solo funcionan en un navegador.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Un <strong>client secret</strong> es una contraseña: si se filtra, cualquiera puede hacerse pasar por la app. La alternativa sin secretos es la <em>managed identity</em> o la <em>federación de identidad</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>8.</strong> ¿Qué tipo de service principal representa una <strong>managed identity</strong> y qué le falta respecto a una app registrada?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Un service principal de tipo especial, que no tiene application object.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Un usuario normal del directorio.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un application object con dos client secrets.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La managed identity se representa con un <strong>service principal de tipo especial</strong>, se le pueden asignar roles, y <strong>no tiene application object</strong> (a diferencia de una app registrada).</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>9.</strong> En una identidad <strong>system-assigned</strong>, ¿qué pasa cuando se elimina el recurso?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">La identidad se elimina con él, porque comparten ciclo de vida.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">La identidad permanece y hay que borrarla aparte.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La identidad se traslada a otro recurso automáticamente.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>system-assigned</strong> está atada al recurso: se crea con él y <em>se borra con él</em>. No se puede compartir.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>10.</strong> ¿Cuál es una ventaja típica de una identidad <strong>user-assigned</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Que solo puede usarla un recurso.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Que puede asignarse a varios recursos y sobrevive si se borra uno.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Que no necesita permisos.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> La <strong>user-assigned</strong> es un recurso independiente: se <em>comparte</em> entre varios recursos y su ciclo de vida es propio, así que borrar un recurso no la elimina.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>11.</strong> Dos App Services necesitan el mismo Key Vault y quieres <strong>una sola</strong> identidad y una sola asignación de rol. ¿Qué eliges?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Dos identidades system-assigned, una por app.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Una identidad user-assigned asignada a las dos apps.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Un client secret compartido en el código.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una <strong>user-assigned</strong> compartida da una identidad y un rol únicos. El costo: ambas apps comparten identidad, así que los registros no distinguen cuál actuó.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>12.</strong> ¿Por qué una <strong>managed identity</strong> no necesita que administres contraseñas?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Porque se autentica según el entorno donde corre el código, sin secreto.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Porque usa una contraseña más larga que las demás.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque no se autentica nunca.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El código pide un token con la librería de identidad (por ejemplo, Azure.Identity) y la plataforma lo entrega <em>según el entorno</em>. No hay contraseña que guardar, rotar ni filtrar.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>13.</strong> Una aplicación obtiene un <strong>token válido</strong>. ¿Eso significa que ya puede acceder al recurso?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Sí: si el token es válido, el acceso está garantizado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">No: falta comprobar los permisos (RBAC) de esa identidad.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Solo si la app está en la misma región.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El token responde "esta identidad es real y el token es para este servicio". Los <strong>permisos</strong> se evalúan aparte: sin el rol adecuado, la respuesta es 403.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>14.</strong> ¿Qué representa el claim <strong>aud</strong> (audience) de un token?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Para qué servicio o audiencia es válido el token.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">El correo del usuario que lo solicitó.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">La fecha en que expira.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> El <strong>aud</strong> indica la <em>audiencia</em>. Un token para Key Vault no sirve para otro servicio: si la audiencia no coincide, el servicio lo rechaza.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>15.</strong> Recibes un <strong>403 Forbidden</strong> con un token válido. ¿Qué está pasando?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">El token está mal formado o expirado.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">La identidad está autenticada, pero no tiene los permisos necesarios.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">El usuario escribió mal la contraseña.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> <strong>401</strong> es problema de autenticación (el token falta o no vale). <strong>403</strong> es problema de autorización: el token vale, pero <em>faltan permisos</em>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>16.</strong> ¿Cuáles son los <strong>tres elementos</strong> de una asignación de rol (role assignment) en Azure RBAC?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Security principal, role definition y scope.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Usuario, contraseña y región.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Suscripción, grupo de recursos y certificado.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una asignación une <strong>quién</strong> (principal), <strong>qué</strong> (rol) y <strong>dónde</strong> (alcance). El modelo es aditivo: tus permisos efectivos son la suma de tus asignaciones.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>17.</strong> Una identidad es <strong>Contributor</strong> del Key Vault. ¿Puede <strong>leer los secretos</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Sí: Contributor lo puede todo.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">No: administrar el recurso no es lo mismo que acceder a los datos.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Solo si está en la misma región.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Son <strong>dos planos distintos</strong>: <em>Actions</em> (administración) y <em>DataActions</em> (datos). Para leer secretos necesitas un rol de datos, como <strong>Key Vault Secrets User</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>18.</strong> Quieres dar a <strong>una persona</strong> permiso para administrar todos los recursos de una <strong>suscripción</strong>. ¿Qué haces?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Asignarle un rol (por ejemplo, Contributor) con alcance en la suscripción.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Crearle una managed identity.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Darle el client secret de la aplicación.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> RBAC asigna un <strong>rol</strong> a un <strong>principal</strong> en un <strong>alcance</strong>. Una persona es un principal válido, y la suscripción es un alcance válido.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>19.</strong> Tu aplicación corre <strong>fuera de Azure</strong> (en AWS). ¿Cuál es la opción habitual para acceder a Key Vault?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">A</span><span class="quiz__texto">Una managed identity de un recurso Azure.</span></button>
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">B</span><span class="quiz__texto">Un service principal con certificado o federación de identidad.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">No es posible acceder a Azure desde fuera.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Una managed identity necesita un recurso Azure. Fuera de Azure se usa un <strong>service principal</strong> con certificado o, mejor, <strong>federación de identidad</strong>.</p>
</div>

<div class="quiz">
<p class="quiz__pregunta"><strong>20.</strong> ¿Por qué un pipeline de GitHub Actions debería usar <strong>Workload Identity Federation</strong>?</p>
<div class="quiz__opciones">
<button type="button" class="quiz__opcion" data-correcta="true"><span class="quiz__letra">A</span><span class="quiz__texto">Porque evita guardar secretos de larga duración que podrían filtrarse.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">B</span><span class="quiz__texto">Porque hace el despliegue más rápido que cualquier otra opción.</span></button>
<button type="button" class="quiz__opcion" data-correcta="false"><span class="quiz__letra">C</span><span class="quiz__texto">Porque no necesita permisos en Azure.</span></button>
</div>
<p class="quiz__justificacion" aria-live="polite" hidden><strong>¡Correcto!</strong> Con <strong>federación</strong>, el pipeline presenta un token OIDC de corta vida que Entra ID acepta por confianza. <em>No hay client secret</em>: si no hay contraseña que guardar, no hay contraseña que robar.</p>
</div>

## Preguntas de repaso (comprensión)

Estas preguntas buscan que <strong>razones y expliques</strong>, no que memorices. Intenta responderlas con tus palabras antes de ver la respuesta.

<details>
<summary>1. Explica con tus palabras por qué el application object y el service principal no son lo mismo.</summary>
<p>El <strong>application object</strong> es la definición global de la aplicación: vive en el tenant donde se registró (el tenant de origen) y sirve como plantilla. El <strong>service principal</strong> es la representación <em>local</em> de esa aplicación en un tenant concreto: es lo que permite autenticarse y ser autorizada en <em>ese</em> directorio. Hay <strong>un</strong> application object y <strong>un</strong> service principal por cada tenant donde se usa la app.</p>
</details>

<details>
<summary>2. Un compañero dice: "le di Contributor en el Key Vault, así que ya puede leer los secretos". ¿Qué le responderías?</summary>
<p>Que se equivoca por el <strong>plano</strong>: Contributor es un permiso de <em>administración</em> (Actions) sobre el recurso, no de acceso a los <em>datos</em> (DataActions). Para leer secretos hace falta un rol de datos, como <strong>Key Vault Secrets User</strong>, asignado en el alcance del Key Vault.</p>
</details>

<details>
<summary>3. Si una llamada devuelve 401 y otra devuelve 403, ¿qué falla en cada caso?</summary>
<p><strong>401</strong> es un problema de <strong>autenticación</strong>: el token falta, es inválido o expiró (Entra ID no reconoce la identidad). <strong>403</strong> es un problema de <strong>autorización</strong>: la identidad es válida, pero no tiene el permiso (rol) para esa acción.</p>
</details>

<details>
<summary>4. ¿Por qué obtener un token con <em>aud</em> de Key Vault no te deja usarlo contra otro servicio?</summary>
<p>Porque el claim <strong>aud</strong> indica la <strong>audiencia</strong> para la que se emitió el token. Cada servicio valida que el token esté dirigido a él; si la audiencia no coincide, lo rechaza. Es una barrera de seguridad que evita reutilizar tokens en servicios para los que no fueron emitidos.</p>
</details>

<details>
<summary>5. Tienes dos apps que necesitan el mismo Key Vault. ¿Cuándo elegirías system-assigned y cuándo user-assigned?</summary>
<p><strong>System-assigned</strong> si quieres que cada app tenga su <em>propia</em> identidad y auditoría separada, asumiendo más configuraciones (y que la identidad se borra con el recurso). <strong>User-assigned</strong> si prefieres <em>una sola</em> identidad y <em>una sola</em> asignación de rol compartida entre ambas apps, con permisos estables aunque recicles los recursos; el costo es que las apps comparten identidad.</p>
</details>

<details>
<summary>6. ¿Por qué una managed identity no puede usarse para una app que corre en tu portátil?</summary>
<p>Porque una managed identity es una identidad que Azure <strong>asigna a un recurso de Azure</strong> y que se autentica <strong>según el entorno</strong> de ese recurso. Fuera de Azure no existe ese entorno, así que se usa un <strong>service principal</strong> (con certificado) o la <strong>federación de identidad</strong>.</p>
</details>

<details>
<summary>7. En un escenario de CI/CD, ¿qué problema resuelve la federación de identidad frente a un client secret?</summary>
<p>El <strong>client secret</strong> es una credencial de larga duración que hay que guardar, rotar y proteger: si se filtra, cualquiera puede usarla. La <strong>federación de identidad</strong> elimina ese secreto: el pipeline presenta un token de corta vida que Entra ID acepta por confianza con el emisor. Sin secreto que guardar, no hay secreto que robar.</p>
</details>

## Fuentes oficiales

Conceptos verificados con la documentación oficial de Microsoft Learn:

- Managed identities for Azure resources — [learn.microsoft.com/entra/identity/managed-identities-azure-resources/overview](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview)
- Application and service principal objects in Microsoft Entra ID — [learn.microsoft.com/entra/identity-platform/app-objects-and-service-principals](https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals)
- What is Azure role-based access control (Azure RBAC) — [learn.microsoft.com/azure/role-based-access-control/overview](https://learn.microsoft.com/en-us/azure/role-based-access-control/overview)
- Managed identities for Azure App Service — [learn.microsoft.com/azure/app-service/overview-managed-identity](https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity)

## Para seguir estudiando

Ya tienes el mapa: cómo se organiza Azure, la diferencia entre autenticación y autorización, las identidades de Entra ID (App Registration, Service Principal y Managed Identity), los permisos con RBAC y los servicios para desplegar. Los siguientes pasos naturales:

- **Autenticación en código:** usar `DefaultAzureCredential` (Azure.Identity) y MSAL en una aplicación Spring Boot real.
- **Key Vault desde Spring Boot:** leer secretos y cadenas de conexión sin exponer credenciales.
- **DevOps y CI/CD:** montar el despliegue con GitHub Actions y Workload Identity Federation.
- **Red y seguridad avanzada:** Private Endpoints, Managed Private Endpoints y redes virtuales detrás de tus servicios.
- **Arquitectura:** cuándo pasar de un monolito a varios servicios y cómo repartir la identidad entre ellos.

> **Recordatorio final:** no memorices nombres de servicios (cambian cada año). Quédate con las **ideas**: primero **autentico** (¿quién es, con qué identidad?), después **autorizo** (¿qué rol, en qué alcance?); las managed identities evitan secretos en Azure; los service principals sirven fuera de Azure; y los permisos de **administración** y de **datos** son distintos. Con eso, cualquier configuración de Azure te resultará legible.
