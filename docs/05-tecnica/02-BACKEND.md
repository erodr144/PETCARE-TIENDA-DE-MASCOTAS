# Backend de PetCare

## 1. Presentación general

El backend es el componente que recibe las solicitudes del frontend, valida la información, ejecuta los casos de uso, aplica las reglas del negocio, consulta o actualiza PostgreSQL y devuelve una respuesta HTTP comprensible para la interfaz.

Una forma sencilla de entenderlo es imaginarlo como el responsable de tomar decisiones, el frontend solicita registrar una mascota o reservar una franja, pero el backend confirma que el propietario existe, que la mascota le pertenece, que la franja está disponible y que la operación no rompe las reglas del sistema.

El backend no depende de la apariencia de la interfaz, no conoce botones ni tarjetas, trabaja con datos, reglas, estados y contratos HTTP, esta separación permite que la misma lógica pueda ser utilizada por otra interfaz en el futuro.

## 2. Tecnologías y librerías

| Elemento | Tecnología | Uso real en el proyecto |
| --- | --- | --- |
| Lenguaje | Java 17 | Clases del dominio, casos de uso, adaptadores y pruebas |
| Framework | Spring Boot 4.1.2 | Arranque, configuración e inyección de dependencias |
| API web | Spring Web MVC | Controladores, rutas REST y respuestas HTTP |
| Persistencia | Spring Data JPA | Repositorios y operaciones de base de datos |
| ORM | Hibernate | Conversión entre objetos Java y tablas relacionales |
| Validación | Jakarta Validation | Restricciones en los objetos de entrada |
| Contraseñas | Password4j 1.8.4 | Generación y verificación de hashes |
| Documentación | Springdoc OpenAPI 3.1.1 | Documentación de la API |
| Base de datos | PostgreSQL 17 | Persistencia de la información |
| Construcción | Maven Wrapper | Instalación y ejecución sin depender de Maven global |
| Pruebas | Spring Boot Test y JUnit | Verificación de servicios, dominio y controladores |
| Ejecución | Podman Compose | Red y comunicación entre backend y PostgreSQL |

Las dependencias están declaradas en `backend/pom.xml`, la configuración principal se encuentra en `backend/src/main/resources/application.yaml` y el punto de inicio está en `PetcareBackendApplication`.

## 3. Organización de paquetes

```text
com.petcare.petcarebackend
├── domain
│   ├── entity
│   ├── enums
│   ├── exception
│   └── valueobject
├── application
│   ├── dto
│   ├── exception
│   ├── port/in
│   │   ├── query
│   │   └── registry
│   ├── port/out
│   └── services
└── infrastructure
    ├── adapter/in
    ├── adapter/persistence
    ├── adapter/repository
    ├── configuration
    ├── entity
    ├── exception
    ├── mapper
    └── services
```

La carpeta `domain` representa el negocio, `application` coordina las acciones que el sistema puede realizar y `infrastructure` contiene los detalles concretos de HTTP, JPA, PostgreSQL, configuración y seguridad.

## 4. Clean Architecture aplicada

PetCare organiza las dependencias hacia el centro, el dominio no depende de Spring ni de PostgreSQL, la aplicación depende de contratos y la infraestructura implementa esos contratos.

```text
Cliente HTTP
    ↓
Controlador de entrada
    ↓
Puerto de entrada
    ↓
Servicio de aplicación
    ↓
Entidad, objeto de valor y regla de dominio
    ↓
Puerto de salida
    ↓
Adaptador JPA
    ↓
Repositorio Spring Data
    ↓
PostgreSQL
```

Esta separación permite cambiar una tecnología externa sin reescribir el dominio, por ejemplo, un repositorio en memoria podría reemplazar temporalmente a PostgreSQL en una prueba sin cambiar el caso de uso que registra una mascota.

## 5. Capa de dominio

La capa de dominio contiene los conceptos que representan el problema de PetCare, sus datos y las reglas que deben cumplirse sin importar si la operación llegó por HTTP, por una prueba o por otra interfaz.

### 5.1 Entidades

| Entidad | Representa | Relaciones principales |
| --- | --- | --- |
| `Owner` | Persona propietaria | Tiene mascotas y solicitudes |
| `Pet` | Mascota registrada | Pertenece a un propietario |
| `Provider` | Persona o negocio proveedor | Publica servicios y atiende solicitudes |
| `Offering` | Servicio de cuidado | Pertenece a un proveedor y tiene franjas |
| `TimeSlot` | Franja horaria | Pertenece a un servicio y controla disponibilidad |
| `ServiceRequest` | Solicitud de atención | Relaciona propietario, mascota, servicio y franja |
| `ServiceRequestHistory` | Cambio de estado | Conserva la trazabilidad de la solicitud |

Las entidades tienen identidad propia mediante UUID, conservan su estado y participan en las reglas del negocio, la persistencia utiliza clases separadas terminadas en `Jpa` para no obligar al dominio a conocer las anotaciones de JPA.

### 5.2 Objetos de valor

Los objetos de valor representan datos que tienen significado y validaciones propias, se encuentran en `domain/valueobject`.

| Objeto de valor | Responsabilidad |
| --- | --- |
| `Email` | Normalizar y validar el correo |
| `Phone` | Limpiar separadores y validar el teléfono |
| `PetName` | Validar y normalizar el nombre de la mascota |
| `OfferingName` | Validar y normalizar el nombre del servicio |
| `CommercialName` | Validar el nombre comercial del proveedor |
| `Price` | Representar un precio no negativo |

El beneficio es que la regla queda cerca del dato, así una clase de aplicación no necesita repetir en varios lugares cómo se valida un correo, un teléfono o un precio.

### 5.3 Enumeraciones

Las enumeraciones evitan utilizar cadenas libres para representar estados y clasificaciones, entre ellas se encuentran `Role`, `TypePet`, `TypeProvider`, `OfferingCategory`, `OfferingType`, `PurchaseType`, `RequestStatus` y `SlotStatus`.

El uso de enumeraciones permite comparar estados de forma segura, reduce errores de escritura y hace más comprensible el código que controla una transición de solicitud o disponibilidad.

## 6. Programación orientada a objetos

El backend aplica encapsulamiento porque los objetos de dominio mantienen sus datos y comportamiento, los controladores no escriben directamente en la base de datos y los servicios no manipulan tablas de forma manual.

Aplica abstracción porque los puertos expresan lo que el sistema necesita sin revelar cómo se ejecuta, `PetRepositoryPort` define operaciones para mascotas, pero no obliga al caso de uso a conocer `JpaRepository`.

Aplica polimorfismo porque los controladores trabajan con contratos de entrada y los servicios utilizan contratos de salida, una implementación real puede ser sustituida por una implementación de prueba sin modificar el consumidor.

Aplica composición porque una solicitud se construye con un propietario, una mascota, un servicio, un proveedor y una franja, también porque un caso de uso combina repositorios, mapeadores y validaciones para completar una operación.

Aplica responsabilidad única porque cada grupo de clases tiene un propósito definido, el controlador gestiona HTTP, el servicio coordina el caso de uso, la entidad representa una regla del negocio, el mapper transforma objetos y el repositorio consulta datos.

Aplica inversión de dependencias porque la aplicación depende de interfaces ubicadas en `application/port`, mientras que la infraestructura implementa esas interfaces desde afuera.

No se utiliza herencia para crear una jerarquía artificial de tipos de mascotas o servicios, se utilizan enumeraciones y composición, la herencia queda reservada para contratos y excepciones cuando aporta significado.

## 7. Capa de aplicación

La capa de aplicación contiene los casos de uso, recibe información de entrada, coordina las dependencias, solicita operaciones al dominio y devuelve resultados preparados para los adaptadores.

| Caso de uso | Clase principal | Responsabilidad |
| --- | --- | --- |
| Registrar propietario | `RegisterOwnerService` | Validar y crear una cuenta |
| Iniciar sesión | `LoginOwnerService` | Verificar correo y contraseña |
| Registrar mascota | `RegisterPetService` | Asociar una mascota a su propietario |
| Consultar mascotas | `ListPetsService` | Listar mascotas activas |
| Registrar proveedor | `RegisterProviderService` | Crear un proveedor de servicios |
| Publicar servicio | `PublishOfferingService` | Asociar un servicio a un proveedor |
| Listar servicios | `ListOfferingsService` | Consultar el catálogo |
| Consultar detalle | `GetOfferingDetailService` | Cargar servicio y disponibilidad |
| Crear franja | `CreateTimeSlotService` | Registrar una franja horaria |
| Listar franjas libres | `ListFreeTimeSlotsService` | Filtrar franjas disponibles |
| Crear solicitud | `CreateServiceRequestService` | Reservar una franja para una mascota |
| Consultar solicitudes propias | `ListOwnerServiceRequestsService` | Mostrar solicitudes del propietario |
| Consultar recibidas | `ListReceivedServiceRequestsService` | Mostrar solicitudes al proveedor |
| Consultar atendidas | `ListProvidedServiceRequestsService` | Mostrar solicitudes gestionadas |
| Consultar historial | `GetServiceRequestHistoryService` | Listar cambios de estado |
| Responder solicitud | `RespondServiceRequestService` | Aceptar, rechazar o cancelar |

Los servicios no conocen el formato visual de React, no construyen HTML y no deciden qué mensaje debe aparecer en una tarjeta, devuelven datos y excepciones que los adaptadores pueden transformar.

## 8. Puertos de entrada y salida

Los puertos de entrada se encuentran en `application/port/in`, expresan acciones o consultas que el sistema ofrece, entre ellos están `OwnerRegistry`, `PetRegistry`, `ProviderRegistry`, `OfferingRegistry`, `TimeSlotRegistry` y `ServiceRequestRegistry`.

Los puertos de consulta están separados en interfaces como `PetQuery`, `OfferingQuery`, `OfferingDetailQuery`, `TimeSlotQuery`, `OwnerServiceRequestQuery`, `ReceivedServiceRequestQuery`, `ProvidedServiceRequestQuery` y `ServiceRequestHistoryQuery`.

Los puertos de salida se encuentran en `application/port/out`, expresan dependencias que necesita la aplicación, entre ellas `OwnerRepositoryPort`, `PetRepositoryPort`, `ProviderRepositoryPort`, `OfferingRepositoryPort`, `TimeSlotRepositoryPort`, `ServiceRequestRepositoryPort`, `ServiceRequestHistoryRepositoryPort` y `PasswordEncoder`.

La aplicación conoce los nombres de los puertos, pero no conoce las clases de infraestructura que los implementan, esta decisión es la que mantiene la dirección de dependencia orientada al dominio.

## 9. Adaptadores de entrada y controladores

Los controladores están en `infrastructure/adapter/in`, reciben solicitudes HTTP, convierten el JSON a DTO, aplican la validación declarativa, llaman a los puertos de entrada y construyen las respuestas.

| Controlador | Ruta base | Responsabilidad |
| --- | --- | --- |
| `AuthController` | `/auth` | Inicio de sesión |
| `RegistryController` | `/registry` | Registro de propietario, mascota y proveedor |
| `PetController` | `/pets` | Consulta de mascotas |
| `OfferingController` | `/services` | Catálogo, detalle y publicación |
| `TimeSlotController` | `/services/{offeringId}/slots` | Creación y consulta de franjas |
| `ServiceRequestController` | `/service-requests` | Solicitud, historial y respuestas |

Los controladores no contienen consultas SQL, no conocen detalles de React y no implementan la regla de disponibilidad, esas responsabilidades pertenecen a los servicios y adaptadores correspondientes.

## 10. Objetos de transferencia y validación

Los DTO se encuentran en `application/dto`, separan el formato HTTP de las entidades del dominio, esta decisión evita exponer directamente objetos internos o entidades JPA.

El DTO `RegisterOwnerRequest` recibe nombre, correo, teléfono y contraseña, utiliza restricciones de campo obligatorio, tamaño, correo válido, formato de teléfono y longitud de contraseña.

El DTO `RegisterPetRequest` recibe `ownerId`, nombre, tipo, edad y descripción, valida que el propietario exista, que el nombre no esté vacío, que el tipo esté definido, que la edad no sea negativa y que la descripción no supere el tamaño permitido.

El DTO `CreateServiceRequestRequest` recibe `ownerId`, `petId`, `slotId` y el tipo de compra cuando corresponde, los identificadores se reciben como UUID y la aplicación verifica las relaciones antes de crear la solicitud.

El DTO `PublishOfferingRequest` recibe proveedor, nombre, descripción, condiciones, precio, categoría y tipo de servicio, la validación impide nombres vacíos, precios negativos y valores fuera del formato definido.

## 11. Flujo de una solicitud HTTP

```text
Frontend api.js
    ↓ JSON
Controller
    ↓ DTO validado
Puerto de entrada
    ↓
Service de aplicación
    ↓
Reglas del dominio
    ↓
Puerto de salida
    ↓
Adaptador de persistencia
    ↓
Repositorio JPA
    ↓
PostgreSQL
```

Cuando la operación termina, el resultado sigue el camino inverso, el adaptador transforma la entidad JPA, el servicio devuelve un resultado de aplicación, el controlador lo convierte en DTO y Spring responde con JSON y código HTTP.

## 12. Adaptadores de persistencia

Los adaptadores se encuentran en `infrastructure/adapter/persistence`, cada adaptador implementa un puerto de salida y utiliza un repositorio Spring Data localizado en `infrastructure/adapter/repository`.

| Adaptador | Repositorio relacionado | Responsabilidad |
| --- | --- | --- |
| `OwnerJpaAdapter` | `OwnerRepository` | Persistir propietarios |
| `PetJpaAdapter` | `PetRepository` | Persistir mascotas |
| `ProviderJpaAdapter` | `ProviderRepository` | Persistir proveedores |
| `OfferingJpaAdapter` | `OfferingRepository` | Persistir servicios |
| `TimeSlotJpaAdapter` | `TimeSlotRepository` | Persistir franjas |
| `ServiceRequestJpaAdapter` | `ServiceRequestRepository` | Persistir solicitudes |
| `ServiceRequestHistoryJpaAdapter` | `ServiceRequestHistoryRepository` | Persistir historial |

Las entidades JPA se encuentran en `infrastructure/entity`, los mappers de `infrastructure/mapper` convierten entre objetos JPA y objetos del dominio, la aplicación no necesita conocer los nombres de columnas ni las anotaciones de persistencia.

## 13. Reglas de negocio principales

El correo del propietario debe ser único, una mascota pertenece a un solo propietario, el nombre normalizado de la mascota no se repite dentro del mismo propietario, un servicio pertenece a un proveedor y una franja pertenece a un servicio.

Una solicitud solamente puede utilizar una mascota perteneciente al propietario que la crea, la franja debe existir, debe pertenecer al servicio seleccionado y debe conservar un estado disponible.

Una franja ocupada no puede recibir otra solicitud compatible, cuando existe una colisión el backend devuelve `409 Conflict`, esta respuesta permite que el frontend actualice la lista sin ocultar el problema.

Una solicitud nueva se crea en estado `PENDIENTE`, una solicitud pendiente puede ser cancelada por el propietario o respondida por el participante autorizado, los cambios se guardan en el historial.

La cancelación no elimina la solicitud, conserva el registro con estado `CANCELADA` y libera la franja, así la información histórica permanece disponible y la franja puede volver a seleccionarse.

## 14. Flujo de reserva de una franja

```text
1. El propietario solicita el catálogo
2. El backend devuelve servicios y precios
3. El propietario abre el detalle
4. El backend devuelve franjas libres
5. El propietario selecciona una mascota y una franja
6. El backend valida propietario, mascota, servicio y franja
7. El backend crea la solicitud pendiente
8. El backend actualiza la disponibilidad
9. El backend registra el historial
10. El frontend muestra la confirmación
```

La validación se realiza en el backend aunque el frontend haya mostrado la franja como libre, esto protege la consistencia cuando dos personas intentan seleccionar la misma opción casi al mismo tiempo.

## 15. Excepciones y respuestas HTTP

Las excepciones del dominio representan estados inválidos, las excepciones de aplicación representan conflictos de casos de uso y `GlobalException` centraliza la transformación de esos problemas a respuestas HTTP.

| Situación | Respuesta esperada |
| --- | --- |
| Datos inválidos | `400 Bad Request` |
| Credenciales inválidas | `401 Unauthorized` |
| Rol o participante no autorizado | `403 Forbidden` |
| Recurso inexistente | `404 Not Found` |
| Registro duplicado o franja ocupada | `409 Conflict` |
| Operación correcta de consulta | `200 OK` |
| Registro creado | `201 Created` |

Entre las excepciones de aplicación se encuentran `OwnerAlreadyExistsException`, `OwnerNotFoundException`, `PetAlreadyExistsException`, `PetNotOwnedException`, `OfferingNotFoundException`, `TimeSlotUnavailableException`, `DuplicateServiceRequestException` y `NotRequestParticipantException`.

La interfaz recibe el detalle de la respuesta y lo muestra mediante `api.js`, esto evita presentar mensajes técnicos incomprensibles cuando el backend puede explicar el conflicto.

## 16. Configuración, seguridad y servicios auxiliares

`application.yaml` construye la conexión JDBC usando `DB_HOST`, `DB_PORT`, `POSTGRES_DB`, `POSTGRES_USER` y `POSTGRES_PASSWORD`, si una variable no existe se utiliza el valor definido para el entorno local.

`SecurityConfig` reúne la configuración de seguridad del backend, `PasswordEncoderService` encapsula Password4j y `ClockConfig` permite centralizar la referencia de tiempo utilizada por las reglas que dependen de fechas.

`DemoDataSeeder` crea información inicial para que el entorno pueda mostrar servicios y franjas durante una demostración, `DatabaseCompatibilityMigration` contiene ajustes de compatibilidad del esquema y `OpenApiConfig` organiza la documentación de la API.

Las contraseñas no deben escribirse en el repositorio, `.env.example` sirve como referencia de variables y cada entorno debe proporcionar sus valores privados por fuera del control de versiones.

## 17. Persistencia y transacciones

La persistencia se realiza mediante JPA e Hibernate, las entidades de infraestructura representan las tablas, los repositorios Spring Data ejecutan las consultas y los adaptadores traducen los resultados al modelo que utiliza la aplicación.

La creación y cancelación de solicitudes debe conservar la relación entre solicitud, franja e historial, por esa razón la operación se coordina dentro del servicio correspondiente y se apoya en el contexto transaccional de Spring.

El esquema utiliza `ddl-auto: update` para el entorno de desarrollo, esta configuración facilita iniciar el proyecto, pero cualquier cambio estructural para un entorno controlado debe revisarse antes de aplicarse.

## 18. Pruebas del backend

Las pruebas están en `backend/src/test`, se organizan por responsabilidad y comprueban servicios de aplicación, entidades, objetos de valor, mappers y controladores.

| Grupo de pruebas | Qué verifica |
| --- | --- |
| Servicios de aplicación | Casos de uso y reglas de coordinación |
| Entidades de dominio | Transiciones y estados válidos |
| Objetos de valor | Correos, teléfonos, nombres y precios |
| Mappers | Conversión entre dominio, DTO y JPA |
| Controladores | Contratos HTTP y códigos de respuesta |
| Integración de contexto | Arranque correcto de Spring Boot |

Las pruebas se ejecutan con el Maven Wrapper desde la carpeta backend.

```bash
cd backend
./mvnw -B test
```

El workflow de GitHub Actions utiliza la misma verificación de Maven, inicia PostgreSQL como servicio y confirma que las pruebas del servidor terminen correctamente.

## 19. Ejecución con contenedores

El backend se ejecuta como servicio `backend` dentro de `compose.yaml`, recibe el nombre interno `db` para conectarse a PostgreSQL y expone el puerto local `8080` para las pruebas desde el navegador.

El arranque general se realiza desde la raíz del proyecto.

```bash
cd /ruta/donde/se/clono/PetCare
bash ./deploy/scripts/up-local.sh
```

El backend espera el healthcheck de PostgreSQL, el volumen conserva la información y el frontend consume la API mediante `http://localhost:8081` en desarrollo, mientras que dentro de la red de contenedores utiliza el puerto interno `8080` o `/api` cuando Nginx actúa como proxy interno.

## 20. Alcance actual y evolución

El backend contiene capacidades para propietario y proveedor, pero el frontend del MVP presenta principalmente el recorrido del propietario, por esa razón algunos endpoints existen como base para una ampliación y no como pantallas terminadas.

La autenticación de esta versión utiliza el identificador enviado por el cliente en
ciertas operaciones y protege las contraseñas mediante hash, el diseño deja separado
el punto donde una versión posterior puede asociar las operaciones con un token y con
roles autenticados.

El modelo está preparado para ampliar servicios, proveedores, franjas y estados sin mezclar esas decisiones con la interfaz, la aplicación de nuevas reglas debe realizarse en los casos de uso y en el dominio, no en el controlador ni en React.

## 21. Evidencias y archivos relacionados

| Tema | Evidencia |
| --- | --- |
| Punto de entrada | `backend/src/main/java/com/petcare/petcarebackend/PetcareBackendApplication.java` |
| Dominio | `backend/src/main/java/.../domain` |
| Casos de uso | `backend/src/main/java/.../application/services` |
| Puertos | `backend/src/main/java/.../application/port` |
| Controladores | `backend/src/main/java/.../infrastructure/adapter/in` |
| Persistencia | `backend/src/main/java/.../infrastructure/adapter/persistence` |
| Entidades JPA | `backend/src/main/java/.../infrastructure/entity` |
| Mappers | `backend/src/main/java/.../infrastructure/mapper` |
| Configuración | `backend/src/main/resources/application.yaml` |
| Dependencias | `backend/pom.xml` |
| Pruebas | `backend/src/test` |
| Base de datos | `03-BASE-DE-DATOS.md` |
| Contratos HTTP | `04-API-INTEGRACION.md` |

Este capítulo debe actualizarse cuando se agregue un caso de uso, cambie una regla del dominio, se modifique un endpoint, se incorpore una dependencia o se cambie la estructura de persistencia.
