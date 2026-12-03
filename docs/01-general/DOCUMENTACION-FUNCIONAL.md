# Documentación funcional de PetCare

Este documento cuenta qué puede hacer PetCare y cómo se debe revisar.

Está escrito para una persona que no necesita conocer el código para probar el sistema.

## 1. Propósito

PetCare reúne la información de las mascotas, los servicios disponibles y las solicitudes de atención.

El propietario puede consultar las opciones, escoger una franja disponible y conservar el historial de lo que ha solicitado.

## 2. Alcance actual

El producto permite:

- crear una cuenta e iniciar sesión;
- registrar y consultar mascotas;
- consultar el catálogo de servicios;
- revisar el detalle y las franjas disponibles;
- solicitar una franja para una mascota;
- consultar el historial de solicitudes;
- cancelar una solicitud pendiente y liberar su franja.

Los pagos, las notificaciones externas y la administración completa para proveedores quedan fuera de esta versión.

Pueden ser ampliaciones posteriores, pero no se deben presentar como funciones terminadas del MVP.

## 3. Usuario y recorrido principal

El usuario principal es el propietario de una mascota.

El recorrido comienza en el acceso y termina cuando la persona revisa o cancela una solicitud.

```text
Crear cuenta → Mis mascotas → Servicios → Detalle y franjas
→ Seleccionar mascota → Solicitar → Solicitudes → Cancelar
```

La navegación visual está representada en `docs/03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg`.

## 4. Requisitos funcionales

| Código | Requisito |
| --- | --- |
| RF-01 | El sistema permite registrar un propietario con sus datos básicos. |
| RF-02 | El propietario puede iniciar sesión con sus credenciales. |
| RF-03 | El propietario puede registrar una mascota asociada a su cuenta. |
| RF-04 | El propietario puede consultar y eliminar sus mascotas cuando no tengan solicitudes que deban conservarse. |
| RF-05 | El sistema muestra los servicios disponibles. |
| RF-06 | El sistema muestra el detalle, precio y franjas de un servicio. |
| RF-07 | El propietario puede solicitar una franja libre para una de sus mascotas. |
| RF-08 | El sistema evita reservar una franja ocupada o duplicar una solicitud activa. |
| RF-09 | El propietario puede consultar sus solicitudes ordenadas por fecha. |
| RF-10 | El propietario puede cancelar una solicitud pendiente. |

## 5. Requisitos no funcionales

| Atributo | Criterio verificable |
| --- | --- |
| Usabilidad | Los mensajes de validación y resultado aparecen en español y describen la acción siguiente. |
| Rendimiento | Las operaciones principales se revisan desde el script de verificación y pueden contrastarse con DevTools o `curl` usando el entorno local. |
| Seguridad | Las operaciones de mascotas y solicitudes verifican el propietario recibido. Las contraseñas no se guardan en texto plano. |
| Fiabilidad | Una franja no puede quedar aceptada para dos solicitudes simultáneas. |
| Mantenibilidad | El backend separa dominio, casos de uso, adaptadores y persistencia. |
| Compatibilidad | La interfaz se puede abrir en un navegador moderno y el entorno local se levanta con Podman Compose. |

## 6. Historias de usuario y criterios de aceptación

Las historias se documentan en [`docs/02-requisitos/HISTORIAS-DE-USUARIO.md`](../02-requisitos/HISTORIAS-DE-USUARIO.md), y sus criterios de aceptación están separados en [`docs/02-requisitos/CRITERIOS-DE-ACEPTACION.md`](../02-requisitos/CRITERIOS-DE-ACEPTACION.md).

El segundo documento es la referencia para ejecutar las comprobaciones y contiene:

- objetivo y valor para el usuario;
- precondiciones y escenario principal;
- criterios Dado / Cuando / Entonces separados por historia;
- respuestas esperadas `201`, `200`, `400`, `403`, `404` y `409`;
- endpoint, pantalla y evidencia automatizada o manual relacionada;
- validaciones exitosas, errores esperados y reglas de disponibilidad;
- relación con los casos PT-01 a PT-07, sin asignar puntajes.

| Código | Historia | Comportamiento que se debe demostrar |
| --- | --- | --- |
| HU-01 | Crear cuenta | Valida datos, evita correos duplicados y confirma el registro. |
| HU-02 | Iniciar sesión | Permite el acceso con credenciales válidas y rechaza credenciales inválidas. |
| HU-03 | Gestionar mascotas | Registra, lista y elimina mascotas respetando la relación con el propietario. |
| HU-04 | Consultar servicios y franjas | Presenta catálogo, detalle, precio, condiciones y disponibilidad futura. |
| HU-05 | Solicitar una franja | Crea una solicitud pendiente y evita ocupaciones duplicadas o inconsistentes. |
| HU-06 | Consultar solicitudes e historial | Muestra únicamente la información de la cuenta y conserva los cambios de estado. |
| HU-07 | Cancelar una solicitud | Permite cancelar solo solicitudes pendientes y libera la franja. |

Esta separación evita criterios ambiguos como “la pantalla funciona” y permite comprobar cada historia con una acción, una respuesta, una regla de negocio concreta y una evidencia que pueda anexarse al informe.

## 7. Diseño visual y prototipo

La interfaz utiliza Plus Jakarta Sans, fondo claro, verde petróleo como color principal, tarjetas blancas, bordes redondeados y botones con acciones explícitas.

Las pantallas documentadas son:

1. Inicio de sesión
2. Registro de cuenta
3. Inicio
4. Mis mascotas
5. Registro de mascota
6. Catálogo de servicios
7. Detalle y franjas
8. Solicitudes

El wireframe de apoyo está en `docs/03-diseno/wireframes/login-wireframe.svg`.

Las capturas del prototipo y de la aplicación deben incorporarse como anexos del informe.

## 8. Prueba funcional

| Caso | Acción | Resultado esperado |
| --- | --- | --- |
| PT-01 | Crear propietario | Cuenta creada sin error |
| PT-02 | Registrar mascota | Mascota visible en el listado |
| PT-03 | Solicitar franja libre | Solicitud pendiente y franja ocupada |
| PT-04 | Solicitar franja ocupada | Respuesta `409` y mensaje en español |
| PT-05 | Consultar historial | Solicitud visible para el propietario correcto |
| PT-06 | Cancelar solicitud | Estado cancelado y franja liberada |
| PT-07 | Solicitar nuevamente | Franja disponible y reservable otra vez |

Los resultados deben registrarse en `docs/06-evidencias/VERIFICACION-LOCAL.md` después de ejecutar cada caso.

Las respuestas `409` son esperadas cuando se intenta duplicar una mascota o reservar una franja que ya está ocupada.

## 9. Trazabilidad entre requisito, historia, pantalla y API

| Requisito | Historia | Pantalla | API o componente relacionado | Caso de prueba |
| --- | --- | --- | --- | --- |
| RF-01 | HU-01 | Crear cuenta | `POST /registry/owner` | PT-01 |
| RF-02 | HU-02 | Iniciar sesión | `POST /auth/login` | Validación de acceso |
| RF-03 | HU-03 | Mis mascotas | `POST /registry/pet`, `GET /pets` | PT-02 |
| RF-04 | HU-03 | Mis mascotas | `DELETE /registry/pet` | PT-02 |
| RF-05 | HU-04 | Servicios | `GET /services` | PT-03 |
| RF-06 | HU-04 | Detalle y franjas | `GET /services/{id}` y `/slots/free` | PT-03 |
| RF-07 | HU-05 | Solicitar servicio | `POST /service-requests` | PT-03 |
| RF-08 | HU-05 | Solicitar servicio | Regla de conflicto HTTP `409` | PT-04 |
| RF-09 | HU-06 | Solicitudes | `GET /service-requests/mine` | PT-05 |
| RF-10 | HU-07 | Solicitudes | `PATCH /service-requests/{id}/cancel` | PT-06 y PT-07 |

Esta relación permite demostrar que la pantalla no está aislada del código: cada función visible tiene una ruta de backend y un caso de validación.

## 10. Estados y respuestas esperadas

| Situación | Respuesta esperada en la interfaz |
| --- | --- |
| Datos válidos | Mensaje de éxito y actualización de la pantalla |
| Campo obligatorio vacío | Validación del formulario y corrección indicada |
| Correo o propietario no válido | Mensaje de error comprensible |
| Mascota repetida | Aviso de conflicto sin duplicar el registro |
| Franja ocupada | Error `409` y actualización de franjas |
| Solicitud cancelada | Estado `Cancelada` y franja liberada |
| Backend no disponible | Mensaje de conexión sin romper la navegación |

## 11. Evidencia que debe acompañar la entrega

- captura de login y registro;
- captura del dashboard;
- captura de mascota registrada;
- captura de catálogo y detalle;
- captura de una franja seleccionada;
- captura de solicitud pendiente;
- captura de cancelación e historial;
- captura de `podman ps`;
- registro de las pruebas automáticas y de usabilidad.

## 12. Cómo probarlo

Desde la raíz del repositorio basta con ejecutar:

```bash
bash ./deploy/scripts/up-local.sh
```

Abrir `http://localhost:5173` y seguir el recorrido principal.

La guía detallada se encuentra en [`GUIA-FUNCIONAMIENTO.md`](GUIA-FUNCIONAMIENTO.md).

## 13. Evidencias de la solución

- recorrido funcional descrito en `GUIA-FUNCIONAMIENTO.md`;
- criterios de aceptación separados por historia de usuario;
- pruebas automatizadas del backend en `backend/src/test/`;
- verificación reproducible mediante `deploy/scripts/verify-local.sh`;
- diagramas, wireframes y prototipo enlazados desde `docs/README.md`;
- referencias académicas organizadas en la entrega consolidada.

Las capturas de la ejecución se incorporan al informe académico con la misma versión del código que se presenta en este repositorio.
