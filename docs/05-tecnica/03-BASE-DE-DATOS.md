# 4. Base de datos

## 4.1 Motor y conexión

PetCare utiliza PostgreSQL 17.

Spring Boot construye la conexión desde `backend/src/main/resources/application.yaml`:

```text
jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${POSTGRES_DB:petcare}
```

La aplicación usa JPA/Hibernate para mapear objetos Java a tablas.

En el entorno local se usa `ddl-auto: update`, por lo que Hibernate puede actualizar el esquema durante el desarrollo.

En un entorno controlado se debe revisar cualquier cambio de esquema antes de aplicarlo.

## 4.2 Tablas y entidades

| Tabla | Entidad JPA | Contenido |
| --- | --- | --- |
| `owners` | `OwnerJpa` | Propietarios, correo, hash, rol y estado |
| `pets` | `PetJpa` | Mascotas y relación con propietario |
| `providers` | `ProviderJpa` | Proveedores de servicios |
| `services` | `OfferingJpa` | Servicios publicados |
| `time_slots` | `TimeSlotJpa` | Fechas, horas y estado de franjas |
| `service_requests` | `ServiceRequestJpa` | Solicitudes y relaciones principales |
| `service_request_history` | `ServiceRequestHistoryJpa` | Cambios de estado y razones |

## 4.3 Relaciones

```text
owners 1 ───── N pets
owners 1 ───── N service_requests
providers 1 ── N services
services 1 ─── N time_slots
pets 1 ─────── N service_requests
services 1 ─── N service_requests
providers 1 ── N service_requests
time_slots 1 ─ N service_requests
service_requests 1 ─ N service_request_history
```

Las relaciones obligatorias se representan con claves foráneas no nulas.

La entidad de solicitud conserva referencias al propietario, mascota, servicio, proveedor y franja que participaron en la operación.

## 4.4 Restricciones importantes

- `owners.email` es único.
- `providers.email` y `providers.name_commercial` son únicos.
- `pets(owner_id, name_normalized)` evita duplicar una mascota dentro del mismo dueño.
- `services(provider_id, name_normalized)` evita repetir un servicio del mismo
proveedor.
- Las entidades de negocio usan UUID como identificador.
- Los estados se almacenan como texto mediante `EnumType.STRING`, lo que facilita la
lectura del esquema y evita depender del orden numérico de un enum.
- Los precios usan precisión 10 y escala 2.
- La mascota dispone de `active` para aplicar eliminación lógica y conservar el
historial de solicitudes.

## 4.5 Ciclo de una solicitud

1. Se valida que el propietario exista.
2. Se valida que la mascota pertenezca al propietario.
3. Se localiza el servicio y la franja.
4. Se verifica que la franja esté disponible.
5. Se crea `service_requests` con estado pendiente.
6. Se actualiza el estado de la franja.
7. Se registra la transición inicial en `service_request_history`.

La cancelación no elimina la solicitud.

Cambia su estado, registra el evento y libera la franja para permitir una nueva solicitud.

## 4.6 Volúmenes y credenciales

En Compose, PostgreSQL usa un volumen persistente:

- local: `petcare-db-data`;
- Despliegue interno: `petcare-db`.

El volumen conserva los datos cuando se recrean los contenedores.

Borrar el volumen es una operación destructiva y no forma parte del arranque normal.

Las credenciales no deben escribirse en este documento ni confirmarse en Git.

Se usa `.env.example` como plantilla y cada entorno conserva su archivo privado.
