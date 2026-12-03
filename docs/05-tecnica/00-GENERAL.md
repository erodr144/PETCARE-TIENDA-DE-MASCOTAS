# Documentación técnica de PetCare

## 1. Propósito del documento

PetCare es una aplicación web orientada a organizar servicios de cuidado para mascotas, el sistema permite crear una cuenta de propietario, registrar mascotas, consultar servicios disponibles, revisar franjas horarias libres, solicitar una atención, consultar el historial y cancelar una solicitud que todavía se encuentre pendiente.

Esta documentación explica la solución desde el punto de vista técnico, describe las tecnologías utilizadas, la organización de carpetas, los componentes del frontend, los módulos del backend, la aplicación de programación orientada a objetos, las conexiones entre las capas, la persistencia en PostgreSQL, los contratos de la API, la ejecución con contenedores y las pruebas disponibles.

El contenido se basa en el código actual del repositorio, por esa razón se diferencia entre las funciones que ya se pueden ejecutar desde la interfaz, las capacidades que existen en el backend y las mejoras que quedan preparadas para una siguiente versión.

## 2. Arquitectura general

PetCare utiliza una arquitectura web de tres niveles, el navegador ejecuta la interfaz construida con React, el backend expone servicios HTTP mediante Spring Boot y PostgreSQL conserva los datos del sistema, cada nivel tiene una responsabilidad independiente y ningún componente del frontend se conecta directamente con la base de datos.

```text
Navegador
    ↓ HTTP y JSON
Frontend React y Vite
    ↓ API REST
Backend Spring Boot
    ↓ JPA y Hibernate
Base de datos PostgreSQL
```

Durante el desarrollo, el frontend se consulta desde el puerto `5173` y el backend desde el puerto `8080`, en el despliegue interno el servidor Nginx entrega los archivos compilados y reenvía la ruta `/api` hacia el servicio backend dentro de la red de Compose.

La arquitectura del backend sigue una separación inspirada en Clean Architecture y arquitectura hexagonal, el dominio se mantiene separado de Spring, HTTP, JPA y PostgreSQL, los casos de uso dependen de interfaces y los detalles concretos se conectan mediante adaptadores.

## 3. Tecnologías utilizadas

| Capa | Tecnología | Uso dentro del proyecto |
| --- | --- | --- |
| Interfaz | React 19.3.1 | Construcción de componentes y pantallas |
| Lenguaje frontend | JavaScript con módulos ES | Lógica de presentación y eventos |
| Build frontend | Vite 8.4.0 | Servidor local y compilación de producción |
| Gestor de dependencias | pnpm 10.14.0 | Instalación y ejecución de scripts |
| Servidor web | Nginx 1.27 Alpine | Entrega del build y proxy interno |
| Lenguaje backend | Java 17 | Implementación del dominio y la API |
| Framework backend | Spring Boot 4.1.2 | Configuración, inyección y ejecución |
| API | Spring Web MVC | Controladores REST y respuestas HTTP |
| Persistencia | Spring Data JPA e Hibernate | Mapeo entre objetos y tablas |
| Validación | Jakarta Validation | Validación de DTO y formularios HTTP |
| Contraseñas | Password4j 1.8.4 | Hash y comprobación de contraseñas |
| Documentación de API | Springdoc OpenAPI 3.1.1 | Exposición de la documentación técnica |
| Base de datos | PostgreSQL 17 | Persistencia relacional |
| Contenedores | Podman Compose | Ejecución coordinada del entorno |
| Integración continua | GitHub Actions | Compilación y pruebas automáticas |

Las versiones se obtienen de `frontend/package.json`, `frontend/vite.config.js`, `backend/pom.xml`, los Dockerfiles y el archivo `compose.yaml`.

## 4. Organización del repositorio

```text
PetCare
├── backend
│   ├── src/main/java/com/petcare/petcarebackend
│   │   ├── domain
│   │   ├── application
│   │   └── infrastructure
│   ├── src/main/resources
│   ├── src/test
│   ├── pom.xml
│   ├── Dockerfile
│   └── Dockerfile.dev
├── frontend
│   ├── src/App.jsx
│   ├── src/api.js
│   ├── src/main.jsx
│   ├── styles.css
│   ├── availability.css
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── deploy/scripts
├── docs
│   ├── 01-general
│   ├── 02-requisitos
│   ├── 03-diseno
│   ├── 04-arquitectura
│   ├── 05-tecnica
│   └── 06-evidencias
├── compose.yaml
├── .env.example
├── README.md
└── LICENSE
```

La carpeta `frontend` contiene la aplicación visual del propietario, la carpeta `backend` contiene el dominio, los casos de uso, los adaptadores y las pruebas, la carpeta `docs` reúne la documentación del producto y la documentación técnica, la carpeta `deploy/scripts` contiene los comandos de arranque, apagado y verificación, el archivo `compose.yaml` coordina los servicios locales.

## 5. Componentes del frontend

El frontend se monta desde `frontend/src/main.jsx`, el archivo importa el componente principal y lo renderiza dentro del elemento raíz definido en `index.html`, la composición principal se encuentra en `frontend/src/App.jsx`.

El componente `App` revisa si existe información de propietario en `localStorage`, cuando existe muestra el panel de trabajo y cuando no existe muestra la pantalla de autenticación, esta decisión permite conservar la sesión visual cuando el navegador se actualiza.

El componente `AuthScreen` concentra las pestañas de inicio de sesión y creación de cuenta, el formulario de inicio de sesión envía los datos a `POST /auth/login`, el formulario de registro envía la información a `POST /registry/owner`, también contiene el modo demo, que permite recorrer la interfaz sin crear registros en el backend.

El componente `Dashboard` mantiene la sección visible, organiza la navegación entre inicio, mascotas, servicios y solicitudes, también controla el cierre de sesión y los mensajes de confirmación que se muestran en la parte superior.

El componente `Home` presenta los accesos principales del propietario, no realiza operaciones de persistencia, su responsabilidad es orientar al usuario hacia el registro de mascotas, la búsqueda de servicios y la consulta de solicitudes.

El componente `Pets` consulta las mascotas del propietario mediante `GET /pets`, registra una mascota mediante `POST /registry/pet` y solicita su eliminación mediante `DELETE /registry/pet`, cuando se utiliza el modo demo mantiene los datos en memoria durante la sesión actual para no generar peticiones al backend.

El componente `Services` carga el catálogo mediante `GET /services`, filtra por nombre o categoría y abre el detalle de cada servicio, el filtro se calcula con `useMemo`, así se evita recalcular la lista cuando cambia otro estado que no afecta la búsqueda.

El componente `ServiceDetail` muestra la descripción, las condiciones, el precio y las franjas libres, cuando el usuario selecciona una franja se consulta la lista de mascotas y se habilita el formulario para solicitarla, después se envía `POST /service-requests`, si el backend responde con conflicto se vuelve a consultar la disponibilidad para evitar mostrar una franja que ya fue tomada.

El componente `History` consulta `GET /service-requests/mine`, muestra el estado de cada solicitud y permite cancelar las solicitudes pendientes mediante `PATCH /service-requests/{id}/cancel`, después de una cancelación actualiza el estado visual y comunica que la franja puede volver a estar disponible.

Los componentes `Notice` y `Logo` son elementos reutilizables, `Notice` muestra mensajes de error, éxito y modo demo, `Logo` centraliza la representación de la marca y evita repetir la ruta del recurso gráfico en distintas pantallas.

## 6. Estado y comunicación del frontend

El estado se administra con `useState`, las consultas asociadas al ciclo de vida utilizan `useEffect` y los valores calculados utilizan `useMemo`, no se incorpora una librería externa de gestión global porque el alcance del MVP se puede resolver con estado local por pantalla y un estado de propietario en `App`.

| Estado o clave | Responsabilidad |
| --- | --- |
| `owner` | Propietario activo en la sesión visual |
| `section` | Pantalla seleccionada dentro del panel |
| `services` | Catálogo recibido desde el backend |
| `selected` | Detalle del servicio que está abierto |
| `slots` | Franjas disponibles para el servicio seleccionado |
| `slotId` | Franja seleccionada antes de solicitar |
| `requests` | Historial de solicitudes del propietario |
| `petcare_owner` | Restauración de la sesión visual |
| `petcare_demo_pets` | Persistencia local de mascotas en modo demo |
| `petcare_api_url` | Sobrescritura opcional de la URL de la API |

El archivo `frontend/src/api.js` centraliza la comunicación HTTP, establece el encabezado JSON, interpreta respuestas, convierte errores del backend en mensajes legibles y define la URL base, en localhost utiliza `http://localhost:8081`, en otro entorno utiliza `/api`, esta última opción permite que Nginx o un servidor equivalente gestione el reenvío interno.

## 7. Backend y Clean Architecture

El paquete raíz del backend es `com.petcare.petcarebackend`, la clase `PetcareBackendApplication` inicia Spring Boot y el resto de paquetes se agrupa por responsabilidad.

La carpeta `domain` contiene el centro de la solución, allí están las entidades `Owner`, `Pet`, `Provider`, `Offering`, `TimeSlot`, `ServiceRequest` y `ServiceRequestHistory`, también se encuentran las enumeraciones, las excepciones del dominio y los objetos de valor.

La carpeta `application` contiene los DTO, los puertos de entrada, los puertos de salida y los servicios de aplicación, aquí se coordinan las operaciones del sistema sin depender de una tabla ni de un controlador específico.

La carpeta `infrastructure` contiene los detalles técnicos, allí se encuentran los controladores HTTP, los adaptadores de persistencia, los repositorios Spring Data, las entidades JPA, los mapeadores, la configuración y el manejo global de excepciones.

```text
PetcareBackendApplication
        ↓
Adaptador HTTP
        ↓
Puerto de entrada
        ↓
Servicio de aplicación
        ↓
Entidad y regla de dominio
        ↓
Puerto de salida
        ↓
Adaptador JPA
        ↓
PostgreSQL
```

## 8. Programación orientada a objetos aplicada

El encapsulamiento se aplica cuando cada objeto administra sus propios datos y reglas, los servicios de aplicación no cambian tablas directamente y los controladores no manipulan entidades de persistencia.

La abstracción se aplica mediante puertos, por ejemplo `PetRepositoryPort` define las operaciones que necesita el caso de uso sin indicar si los datos provienen de JPA, de una implementación en memoria o de otra tecnología.

El polimorfismo aparece cuando los servicios trabajan con interfaces y las implementaciones concretas se conectan mediante inyección de dependencias, esta decisión permite probar un caso de uso con repositorios simulados sin levantar toda la infraestructura.

La composición aparece en la relación entre una solicitud, su propietario, su mascota, el servicio seleccionado y la franja horaria, también aparece cuando un caso de uso combina repositorios, mapeadores y validaciones para completar una operación.

La responsabilidad única se observa en la separación entre controladores, servicios, entidades, objetos de valor, repositorios y mapeadores, cada clase tiene una razón principal para cambiar.

La inversión de dependencias se logra porque los servicios de aplicación dependen de puertos y no de `JpaRepository`, los adaptadores de infraestructura implementan los puertos desde afuera, así el dominio no conoce Spring ni PostgreSQL.

No se utiliza herencia artificial para representar los tipos de mascota o de servicio, se utilizan enumeraciones y composición, esta decisión reduce el acoplamiento y conserva un modelo de negocio más fácil de extender.

## 9. Casos de uso del backend

| Caso de uso | Servicio principal | Resultado |
| --- | --- | --- |
| Registrar propietario | `RegisterOwnerService` | Propietario persistido |
| Iniciar sesión | `LoginOwnerService` | Datos básicos del propietario |
| Registrar mascota | `RegisterPetService` | Mascota asociada al propietario |
| Listar mascotas | `ListPetsService` | Mascotas activas del propietario |
| Publicar servicio | `PublishOfferingService` | Servicio asociado a proveedor |
| Consultar catálogo | `ListOfferingsService` | Lista de servicios disponibles |
| Consultar detalle | `GetOfferingDetailService` | Servicio y franjas libres |
| Crear franja | `CreateTimeSlotService` | Franja disponible |
| Consultar disponibilidad | `ListFreeTimeSlotsService` | Franjas que pueden solicitarse |
| Crear solicitud | `CreateServiceRequestService` | Solicitud pendiente |
| Consultar historial | `GetServiceRequestHistoryService` | Transiciones de estado |
| Consultar solicitudes propias | `ListOwnerServiceRequestsService` | Solicitudes del propietario |
| Aceptar o rechazar | `RespondServiceRequestService` | Cambio controlado de estado |
| Registrar proveedor | `RegisterProviderService` | Proveedor persistido |

## 10. Base de datos y persistencia

PetCare utiliza PostgreSQL 17, la conexión se configura desde `backend/src/main/resources/application.yaml` y utiliza las variables `DB_HOST`, `DB_PORT`, `POSTGRES_DB`, `POSTGRES_USER` y `POSTGRES_PASSWORD`.

| Entidad de negocio | Entidad JPA | Responsabilidad |
| --- | --- | --- |
| `Owner` | `OwnerJpa` | Propietarios, correo, rol y credenciales |
| `Pet` | `PetJpa` | Mascotas y propietario asociado |
| `Provider` | `ProviderJpa` | Proveedores de servicios |
| `Offering` | `OfferingJpa` | Servicios publicados |
| `TimeSlot` | `TimeSlotJpa` | Fecha, hora y disponibilidad |
| `ServiceRequest` | `ServiceRequestJpa` | Solicitud y relaciones principales |
| `ServiceRequestHistory` | `ServiceRequestHistoryJpa` | Historial de cambios |

Las relaciones principales son un propietario con varias mascotas, un proveedor con varios servicios, un servicio con varias franjas, una mascota con varias solicitudes y una solicitud con varias entradas de historial.

Los identificadores utilizan UUID, los estados se almacenan como texto mediante enumeraciones, los precios se representan con precisión decimal, los correos y nombres normalizados tienen restricciones de unicidad y la mascota utiliza un indicador de actividad para conservar referencias necesarias para el historial.

La creación de una solicitud valida que el propietario exista, que la mascota le pertenezca, que el servicio esté disponible y que la franja todavía pueda reservarse, después crea la solicitud, actualiza la disponibilidad y registra el evento inicial.

La cancelación no elimina el registro, cambia su estado, conserva el historial y libera la franja para que pueda utilizarse nuevamente, esta decisión protege la trazabilidad de la operación.

## 11. API e integración

| Método | Endpoint | Uso en el sistema |
| --- | --- | --- |
| `POST` | `/registry/owner` | Crear propietario |
| `POST` | `/auth/login` | Iniciar sesión |
| `GET` | `/pets?ownerId={id}` | Consultar mascotas |
| `POST` | `/registry/pet` | Registrar mascota |
| `DELETE` | `/registry/pet?petId={id}&ownerId={id}` | Eliminar mascota |
| `GET` | `/services` | Consultar catálogo |
| `GET` | `/services/{id}` | Consultar detalle y disponibilidad |
| `GET` | `/services/{id}/slots/free` | Consultar franjas libres |
| `POST` | `/service-requests` | Crear solicitud |
| `GET` | `/service-requests/mine?ownerId={id}` | Consultar historial propio |
| `PATCH` | `/service-requests/{id}/cancel?ownerId={id}` | Cancelar solicitud |

El registro de propietario recibe nombre, correo, teléfono y contraseña, el registro de mascota recibe propietario, nombre, tipo, edad y descripción, la solicitud recibe propietario, mascota y franja, los valores se transportan como JSON y los identificadores se representan como UUID.

Los códigos principales son `200` para consultas y actualizaciones exitosas, `201` para registros creados, `400` para datos inválidos, `401` para credenciales inválidas, `403` para permisos insuficientes, `404` para recursos inexistentes y `409` para duplicados, estados incompatibles o franjas que ya fueron ocupadas.

Cuando el backend responde con `409`, el frontend conserva el mensaje recibido y actualiza la disponibilidad consultando nuevamente el detalle del servicio, de esta forma la pantalla no presenta como libre una franja que otro usuario ya reservó.

## 12. Contenedores y despliegue interno

El archivo `compose.yaml` define los servicios `db`, `backend` y `frontend`, PostgreSQL utiliza un volumen persistente, el backend espera el estado saludable de la base de datos y el frontend se sirve mediante Nginx.

```text
petcare-db
    ↓ red interna de Compose
petcare-backend
    ↓ red interna de Compose
petcare-frontend
    ↓ puerto local 5173
navegador
```

El comando recomendado para iniciar el proyecto es el siguiente.

```bash
cd /ruta/donde/se/clono/PetCare
bash ./deploy/scripts/up-local.sh
```

La interfaz queda disponible en `http://localhost:5173`, el backend queda disponible en `http://localhost:8081` y PostgreSQL queda limitado al acceso local definido en Compose, dentro de la red de contenedores el backend continúa escuchando en `8080`.

Para detener el entorno se utiliza el script `deploy/scripts/down-local.sh`, para verificar la salud del entorno se utiliza `deploy/scripts/verify-local.sh`, los scripts no deben borrar el volumen de datos como parte del arranque normal.

## 13. Pruebas e integración continua

El backend contiene pruebas de servicios, entidades, objetos de valor, mapeadores y controladores, los nombres de los archivos permiten identificar las reglas cubiertas, entre ellas el registro de propietarios, el registro de mascotas, la creación de franjas, la disponibilidad, la creación de solicitudes, la respuesta a solicitudes y la validación de conflictos.

El frontend se valida mediante la instalación de dependencias y la ejecución de `pnpm run build`, el build confirma que Vite puede transformar los componentes y generar los archivos estáticos.

El workflow `.github/workflows/ci.yml` ejecuta las pruebas del backend con Maven y el build del frontend con pnpm, el workflow no despliega a servidores externos, su responsabilidad es comprobar la calidad de las ramas y de las integraciones.

## 14. Seguridad y límites actuales

Las credenciales se entregan mediante variables de entorno, los valores sensibles no deben incorporarse al repositorio, `.env.example` solo contiene una referencia de configuración.

Las contraseñas no se guardan en texto plano, se utiliza Password4j para generar y verificar el hash, la sesión visual del MVP se conserva en `localStorage`, todavía no se utiliza JWT y los DTO reciben temporalmente el identificador del propietario o del proveedor.

El propio código deja preparada la evolución para que esos identificadores provengan de una identidad autenticada, esa mejora debe implementarse antes de convertir el MVP en un sistema público con múltiples perfiles y permisos.

El frontend no tiene acceso directo a PostgreSQL, el backend es el único componente que consulta la persistencia, la base de datos se mantiene en un volumen y no se elimina durante una actualización normal.

## 15. Trazabilidad de la implementación

| Tema documentado | Evidencia en el repositorio |
| --- | --- |
| Componentes React | `frontend/src/App.jsx` |
| Cliente HTTP | `frontend/src/api.js` |
| Dependencias frontend | `frontend/package.json` |
| Configuración de Vite | `frontend/vite.config.js` |
| Controladores REST | `backend/src/main/java/.../infrastructure/adapter/in` |
| Casos de uso | `backend/src/main/java/.../application/services` |
| Dominio y POO | `backend/src/main/java/.../domain` |
| Persistencia | `backend/src/main/java/.../infrastructure/adapter/persistence` |
| Configuración de PostgreSQL | `backend/src/main/resources/application.yaml` |
| Pruebas | `backend/src/test` |
| Contenedores | `compose.yaml`, `backend/Dockerfile*`, `frontend/Dockerfile` |
| Verificación local | `deploy/scripts` y `docs/06-evidencias` |
| Integración continua | `.github/workflows/ci.yml` |

La documentación técnica debe actualizarse junto con el código, cuando cambie un endpoint, una dependencia, una regla de negocio o un componente visual, se debe actualizar el capítulo correspondiente y dejar una evidencia de verificación.
