# Decisiones de arquitectura de PetCare

Aquí reunimos los criterios técnicos que ordenan el backend de **PetCare** la idea es que cualquiera que entre al repositorio pueda leer el código, levantar el proyecto y entender por qué cada pieza queda en una capa concreta sin tener que adivinarlo.

## Alcance del MVP

El flujo central está pensado desde el lado del dueño de una mascota y cubre estos pasos:

1. Crear una cuenta e iniciar sesión.
2. Dar de alta y consultar sus mascotas.
3. Revisar el catálogo de servicios.
4. Ver el detalle de un servicio junto con las franjas libres.
5. Registrar una solicitud para una mascota.
6. Consultar el historial y cancelar una solicitud que siga pendiente.

En pantalla se muestran mensajes claros cuando una franja ya fue tomada, cuando la mascota consultada no pertenece al propietario o cuando todavía no hay información disponible.

## Clean Architecture aplicada

El backend deja aparte las reglas del negocio frente a los detalles externos las dependencias siempre apuntan hacia adentro: el núcleo del dominio no sabe nada de Spring, HTTP ni PostgreSQL.

### Dominio

Dentro de `domain/entity` viven las entidades y reglas propias del problema: `Owner`, `Pet`, `Offering`, `TimeSlot` y `ServiceRequest` lo que es, `domain/valueobject` agrupa validaciones pequeñas y reutilizables, como correo, teléfono, nombre y precio.

### Aplicación

En `application/services` se coordinan los casos de uso se controla el orden de las operaciones, se aplican permisos y se llaman los puertos necesarios, mientras que los contratos de entrada y salida quedan definidos en `application/port/in` y `application/port/out`.

Algunos ejemplos de casos de uso son:

* `RegisterOwnerService` y `LoginOwnerService`
* `RegisterPetService` y `ListPetsService`
* `ListOfferingsService` y `GetOfferingDetailService`
* `CreateTimeSlotService` y `ListFreeTimeSlotsService`
* `CreateServiceRequestService` y `ListOwnerServiceRequestsService`

### Adaptadores

`infrastructure/adapter/in` recibe las peticiones HTTP y las traduce hacia la capa de aplicación. `infrastructure/adapter/persistence` implementa los puertos apoyándose en Spring Data JPA, y `infrastructure/entity` junto con `infrastructure/mapper` hacen la conversión entre el modelo persistente y el dominio.

El frontend solo consume la API: no entra a repositorios ni conoce cómo están armadas las tablas en la base de datos.

## Reglas importantes

    * Toda consulta de mascota se acota al propietario que la registró
    * Un horario ya ocupado no puede recibir una segunda solicitud
    * Crear la solicitud y marcar la franja como ocupada ocurre dentro de una misma transacción
    * Al cancelar, la franja queda libre de nuevo y se conserva el historial de la solicitud
    * Las contraseñas se guardan mediante un hash, nunca en texto plano
    * Los errores se traducen a respuestas HTTP entendibles para la interfaz

## Persistencia y ejecución

PostgreSQL guarda propietarios, mascotas, publicaciones, franjas y solicitudes.

Los ajustes locales se manejan con variables de entorno y en el repositorio solo queda `.env.example` como referencia.

Para levantar todo el entorno se ejecuta:

```bash
bash ./deploy/scripts/up-local.sh

```

La organización de paquetes, los puertos y los adaptadores se pueden revisar directamente en `backend/src/main/java/com/petcare/petcarebackend`.
