# Historias de usuario y referencia funcional

> Los criterios de aceptación se encuentran separados en
> [`CRITERIOS-DE-ACEPTACION.md`](CRITERIOS-DE-ACEPTACION.md). Este documento conserva
> la descripción completa de las historias, sus escenarios y su trazabilidad.

## 1. Propósito

Este documento define las historias de usuario del MVP de PetCare y establece cómo
se verifica cada comportamiento. La redacción usa el formato **Dado / Cuando /
Entonces** para que el requisito sea comprobable desde la interfaz, la API y las
pruebas automatizadas del backend.

Las historias se derivan del recorrido principal del propietario:

```text
Crear cuenta → Iniciar sesión → Registrar mascota → Consultar servicios
→ Elegir franja → Solicitar servicio → Revisar solicitudes → Cancelar si aplica
```

El MVP actual utiliza identificadores de propietario enviados desde el cliente para
las operaciones que todavía no cuentan con JWT. Esta es una decisión temporal del
prototipo funcional y no debe confundirse con una autorización definitiva.

## 2. Alcance y reglas comunes

| Aspecto | Regla implementada |
| --- | --- |
| Actor principal | Propietario de una mascota con rol `USER`. |
| Cuenta | El correo debe tener formato válido y la contraseña debe tener entre 8 y 72 caracteres. |
| Mascota | Requiere nombre, tipo y edad mayor o igual a cero. La descripción es opcional y admite hasta 500 caracteres. |
| Servicio | El catálogo expone nombre, descripción, condiciones, precio, categoría, tipo e imagen cuando existe. |
| Franja | Solo se muestran franjas futuras y libres; incluyen fecha, hora de inicio y hora de finalización. |
| Solicitud | Una solicitud nueva se crea en estado `PENDIENTE`. |
| Exclusividad | Una mascota no puede tener dos servicios activos con horarios superpuestos. |
| Cancelación | Solo el propietario de la solicitud puede cancelarla mientras esté pendiente. |
| Historial | Cada cambio de estado se conserva como una entrada con estado, motivo y fecha. |
| Respuesta ante conflicto | Una franja ocupada, una solicitud duplicada o una acción no permitida por el estado responde con `409`. |

## 3. Resumen de cobertura

| Código | Historia | Requisitos cubiertos | Prioridad | Pantalla principal |
| --- | --- | --- | --- | --- |
| HU-01 | Crear cuenta | RF-01 | Alta | Crear cuenta |
| HU-02 | Iniciar sesión | RF-02 | Alta | Iniciar sesión |
| HU-03 | Gestionar mascotas | RF-03, RF-04 | Alta | Mis mascotas |
| HU-04 | Consultar servicios y franjas | RF-05, RF-06 | Alta | Servicios / Detalle |
| HU-05 | Solicitar una franja | RF-07, RF-08 | Alta | Detalle y franjas |
| HU-06 | Consultar solicitudes e historial | RF-09 | Media | Solicitudes |
| HU-07 | Cancelar una solicitud | RF-10 | Alta | Solicitudes |

---

## HU-01 · Crear cuenta de propietario

**Como** visitante  
**quiero** registrar mis datos básicos en PetCare  
**para** crear una cuenta y gestionar mis mascotas y solicitudes.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisito relacionado | RF-01 |
| Entrada | Nombre, correo electrónico, teléfono y contraseña. |
| Servicio | `POST /registry/owner` |
| Resultado exitoso | HTTP `201`, identificador de la cuenta y mensaje de confirmación. |

### Precondiciones

1. La persona se encuentra en la pestaña **Crear cuenta**.
2. El correo no está registrado previamente como propietario ni como proveedor.

### Escenario principal

1. La persona diligencia nombre, correo, teléfono y contraseña.
2. El sistema valida los campos antes de enviarlos.
3. El backend verifica que el correo esté disponible.
4. El sistema crea la cuenta y almacena la contraseña protegida mediante el servicio
   de codificación configurado.
5. La interfaz informa que el registro fue exitoso y permite continuar al acceso.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-01-CA-01 | Los cuatro campos tienen valores válidos y el correo está disponible | La persona selecciona **Crear cuenta** | Se envía `POST /registry/owner`, se recibe `201` y se muestra confirmación con el identificador generado. |
| HU-01-CA-02 | Falta un campo, el correo no tiene formato válido o la contraseña tiene menos de 8 caracteres | La persona intenta registrar la cuenta | La operación se bloquea, se indica el campo que debe corregirse y no se crea un registro incompleto. |
| HU-01-CA-03 | Ya existe una cuenta con el mismo correo | La persona envía el formulario | El backend responde `409`, la interfaz muestra un conflicto comprensible y se conserva la cuenta original. |
| HU-01-CA-04 | La cuenta se crea correctamente | Se revisa la respuesta | La respuesta no expone la contraseña en texto plano y permite continuar con el inicio de sesión. |

### Excepciones y mensajes esperados

- `400`: datos ausentes o inválidos.
- `409`: correo ya registrado.
- Error de conexión: la interfaz comunica que el backend no está disponible y permite
  reintentar sin perder los datos que el navegador conserve.

### Evidencia técnica

- Endpoint: `RegistryController.registryOwner`.
- Caso automatizado: `RegisterOwnerServiceTest.savesOwnerWithHashedPasswordAndReturnsItsId`.
- Casos de rechazo: `rejectsAlreadyRegisteredEmail`,
  `rejectsEmailAlreadyRegisteredByProvider` y `rejectsInvalidEmailBeforeTouchingRepository`.

---

## HU-02 · Iniciar sesión

**Como** propietario registrado  
**quiero** autenticarme con mi correo y contraseña  
**para** acceder a mis mascotas y solicitudes.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisito relacionado | RF-02 |
| Entrada | Correo electrónico y contraseña. |
| Servicio | `POST /auth/login` |
| Resultado exitoso | HTTP `200` y datos de la cuenta necesarios para continuar. |

### Precondiciones

1. La cuenta ya fue creada.
2. La persona se encuentra en **Iniciar sesión**.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-02-CA-01 | El correo pertenece a una cuenta y la contraseña coincide | La persona envía el formulario | El backend responde `200` y la aplicación establece la sesión de trabajo para mostrar **Inicio**. |
| HU-02-CA-02 | El correo no existe o la contraseña no coincide | La persona intenta entrar | Se rechaza el acceso con un mensaje de credenciales inválidas y no se muestra información privada. |
| HU-02-CA-03 | Falta el correo o la contraseña no cumple la longitud mínima | Se envía el formulario | La validación devuelve `400` o impide el envío y solicita corregir los datos. |
| HU-02-CA-04 | La sesión está activa | La persona navega por **Mis mascotas**, **Servicios** o **Solicitudes** | La aplicación conserva el propietario seleccionado para consultar y modificar sus datos. |

### Evidencia técnica

- Endpoint: `AuthController.login`.
- DTO de entrada: `LoginOwnerRequest`.
- La contraseña se compara mediante el servicio de codificación; no se compara ni se
  documenta como texto plano.
- En la entrega académica, este recorrido debe acompañarse con una evidencia manual
  de acceso válido y de credenciales rechazadas, porque no existe un caso de prueba
  automatizado específico para el controlador de autenticación.

---

## HU-03 · Gestionar mascotas

**Como** propietario  
**quiero** registrar, consultar y eliminar mis mascotas cuando sea permitido  
**para** asociarlas a una solicitud de servicio.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisitos relacionados | RF-03 y RF-04 |
| Servicios | `POST /registry/pet`, `GET /pets?ownerId=...`, `DELETE /registry/pet?petId=...&ownerId=...` |
| Datos | Nombre, tipo, edad y descripción opcional. |

### Escenario principal

1. El propietario abre **Mis mascotas**.
2. Selecciona **Agregar mascota** y completa el formulario.
3. El sistema valida la información y verifica que el propietario exista.
4. La mascota se guarda vinculada al propietario.
5. El listado se actualiza y permite consultar sus datos.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-03-CA-01 | Existe un propietario y el nombre, tipo y edad son válidos | Se envía el formulario de mascota | Se recibe `201`, se genera un identificador y la mascota aparece en **Mis mascotas**. |
| HU-03-CA-02 | El propietario no existe | Se intenta registrar la mascota | El backend responde `404` y no se guarda una mascota sin propietario. |
| HU-03-CA-03 | El propietario ya tiene una mascota con el mismo nombre normalizado | Se intenta registrar otra con ese nombre | El backend responde `409`, se conserva el registro anterior y la interfaz explica el conflicto. |
| HU-03-CA-04 | El propietario consulta su listado | Abre **Mis mascotas** o actualiza la vista | Solo se muestran las mascotas asociadas al `ownerId` consultado. |
| HU-03-CA-05 | La mascota no tiene una solicitud que deba conservarse | El propietario confirma **Eliminar** | Se ejecuta el `DELETE`, se recibe `204` y la tarjeta desaparece del listado. |
| HU-03-CA-06 | La mascota tiene solicitudes asociadas o el backend no permite su eliminación | El propietario confirma **Eliminar** | La interfaz conserva la mascota y comunica que debe conservarse el historial. |

### Validaciones

- Nombre obligatorio y de máximo 100 caracteres.
- Tipo obligatorio.
- Edad entera mayor o igual a cero.
- Descripción opcional de máximo 500 caracteres.
- La relación mascota-propietario se valida también al solicitar un servicio; no basta
  con enviar un identificador ajeno.

### Evidencia técnica

- Casos automatizados: `RegisterPetServiceTest.savesPetAndReturnsItsId`,
  `rejectsUnknownOwner` y `rejectsDuplicateNameForSameOwner`.
- Consulta: `ListPetsServiceTest.returnsThePetsOfTheOwner`.
- Control de acceso de mascota en solicitud:
  `ServiceRequestControllerTest.returnsForbiddenForPetOfAnotherOwner`.

---

## HU-04 · Consultar servicios y franjas disponibles

**Como** propietario  
**quiero** consultar el catálogo, el detalle y las franjas disponibles  
**para** elegir una opción adecuada para mi mascota.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisitos relacionados | RF-05 y RF-06 |
| Servicios | `GET /services`, `GET /services/{id}`, `GET /services/{id}/slots/free` |
| Pantallas | **Servicios** y **Detalle y franjas** |

### Escenario principal

1. El propietario abre **Servicios**.
2. La aplicación consulta el catálogo y presenta tarjetas con nombre, categoría y precio.
3. La persona abre el detalle de un servicio.
4. La aplicación muestra descripción, condiciones, proveedor y franjas futuras libres.
5. La persona selecciona una franja para iniciar la solicitud.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-04-CA-01 | El catálogo está disponible | Se abre **Servicios** | Se muestran los servicios recibidos, sin inventar datos cuando la respuesta está vacía. |
| HU-04-CA-02 | Existe un servicio seleccionado | La persona abre su detalle | Se muestran nombre, descripción, condiciones, precio, categoría, proveedor y franjas libres. |
| HU-04-CA-03 | Hay franjas futuras y libres | Se consulta el detalle | Las franjas se presentan con fecha, hora inicial y hora final, ordenadas por fecha y hora. |
| HU-04-CA-04 | No hay franjas disponibles | Se consulta el detalle | La interfaz informa que no hay franjas libres y no permite enviar una solicitud sin seleccionar una. |
| HU-04-CA-05 | El identificador del servicio no existe | Se solicita el detalle | El backend responde `404` y la interfaz muestra un mensaje de servicio no encontrado. |

### Evidencia técnica

- `OfferingControllerTest.listsEverythingWithoutCategory`.
- `OfferingControllerTest.returnsOfferingDetail`.
- `GetOfferingDetailServiceTest.combinesOfferingProviderAndFreeSlots`.
- `ListFreeTimeSlotsServiceTest.returnsFreeSlotsStartingAfterNowInBogota`.

---

## HU-05 · Solicitar una franja para una mascota

**Como** propietario  
**quiero** seleccionar una mascota y una franja libre  
**para** solicitar un servicio sin perder la disponibilidad de la agenda.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisitos relacionados | RF-07 y RF-08 |
| Servicio | `POST /service-requests` |
| Datos mínimos | `ownerId`, `petId` y `slotId`. |
| Resultado exitoso | HTTP `201`, solicitud `PENDIENTE` y franja ocupada de forma transaccional. |

### Precondiciones

1. El propietario existe y tiene rol `USER`.
2. La mascota pertenece al propietario.
3. La franja existe, es futura y está libre.
4. El servicio asociado a la franja existe.

### Escenario principal

1. La persona selecciona un servicio y una franja.
2. La aplicación carga las mascotas del propietario.
3. La persona selecciona una mascota y pulsa **Solicitar**.
4. El backend verifica propietario, mascota, servicio y franja dentro de una operación
   transaccional.
5. Se crea la solicitud en estado `PENDIENTE`, se registra su primera entrada de
   historial y se ocupa la franja.
6. La aplicación muestra la confirmación y permite ir a **Solicitudes**.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-05-CA-01 | Propietario, mascota y franja libre son válidos | Se confirma la solicitud | Se recibe `201`, la respuesta incluye mascota, servicio, fecha, horario, precio y estado `PENDIENTE`. |
| HU-05-CA-02 | La mascota pertenece a otro propietario | Se intenta enviar la solicitud | Se responde `403`, no se crea la solicitud y la franja permanece disponible. |
| HU-05-CA-03 | La franja ya está ocupada o ya comenzó | Se intenta solicitarla | Se responde `409`, no se crea una segunda reserva y el sistema conserva la consistencia de la agenda. |
| HU-05-CA-04 | La mascota ya tiene otro servicio activo con horario superpuesto | Se confirma una segunda solicitud | Se responde `409` y se informa que la mascota ya tiene un servicio en ese horario. |
| HU-05-CA-05 | Faltan datos o el identificador no existe | Se envía la petición | Se responde `400` o `404` según el caso y no se persiste una solicitud incompleta. |
| HU-05-CA-06 | La operación falla después de validar la disponibilidad | Ocurre un error durante la transacción | La ocupación de la franja y la solicitud se revierten juntas; no queda una franja ocupada sin solicitud. |

### Regla de productos

El backend también contempla productos con `purchaseType` (`RETIRO` o `ENTREGA`).
Para el flujo académico principal se valida el caso de servicio con franja. Si se
prueba un producto, el tipo de compra es obligatorio y una franja de producto no se
ocupa como una cita de servicio.

### Evidencia técnica

- `ServiceRequestControllerTest.createsRequestAndReturnsConfirmation`.
- `CreateServiceRequestServiceTest.rejectsPetOfAnotherOwner`.
- `CreateServiceRequestServiceTest.rejectsSlotAlreadyOccupied`.
- `CreateServiceRequestServiceTest.rejectsPetWithOverlappingService`.
- `CreateServiceRequestServiceTest.rejectsSlotThatAlreadyStarted`.
- `ServiceRequestControllerTest.returnsConflictForUnavailableSlot` y
  `returnsConflictForDuplicateRequest`.

---

## HU-06 · Consultar solicitudes e historial

**Como** propietario  
**quiero** consultar mis solicitudes y el historial de cambios  
**para** conocer la fecha, el servicio, la mascota y el estado de cada solicitud.

| Elemento | Definición |
| --- | --- |
| Prioridad | Media |
| Requisito relacionado | RF-09 |
| Servicios | `GET /service-requests/mine?ownerId=...` y `GET /service-requests/{id}/history?accountId=...` |
| Pantalla | **Solicitudes** |

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-06-CA-01 | El propietario tiene solicitudes | Abre **Solicitudes** | Se muestran únicamente sus solicitudes, con servicio, mascota, fecha, hora y estado actual. |
| HU-06-CA-02 | El propietario no tiene solicitudes | Abre **Solicitudes** | Se muestra un estado vacío con una acción para consultar servicios. |
| HU-06-CA-03 | Existen varias solicitudes | Se consulta el listado | Se presentan de la más reciente a la más antigua según la franja. |
| HU-06-CA-04 | La solicitud existe y la cuenta es el propietario o proveedor participante | Se consulta el historial | Se muestran servicio, descripción, mascota y entradas de estado con fecha y motivo. |
| HU-06-CA-05 | La cuenta no participa en la solicitud | Se intenta consultar el historial | Se responde `403` y no se revela información de otra cuenta. |
| HU-06-CA-06 | La solicitud no existe | Se consulta su historial | Se responde `404` y la interfaz informa que no fue encontrada. |

### Estados visibles

La interfaz representa, como mínimo, `PENDIENTE`, `ACEPTADA`, `RECHAZADA` y
`CANCELADA`. Una solicitud pendiente muestra la acción **Cancelar**; los demás
estados no deben ofrecer una cancelación que el backend no permita.

### Evidencia técnica

- `ServiceRequestControllerTest.listsTheRequestsOfTheOwner`.
- `ServiceRequestControllerTest.returnsTheHistoryWithDescriptionPetAndEntries`.
- `ServiceRequestControllerTest.historyReturnsForbiddenForOtherAccounts`.
- `ServiceRequestControllerTest.historyReturnsNotFoundForUnknownRequest`.
- `ServiceRequestQueriesTest.otherAccountsCannotGetTheHistory`.

---

## HU-07 · Cancelar una solicitud pendiente

**Como** propietario  
**quiero** cancelar una solicitud que aún está pendiente  
**para** liberar la franja si ya no necesito el servicio.

| Elemento | Definición |
| --- | --- |
| Prioridad | Alta |
| Requisito relacionado | RF-10 |
| Servicio | `PATCH /service-requests/{id}/cancel?ownerId=...` |
| Resultado exitoso | HTTP `200`, estado `CANCELADA`, historial actualizado y franja liberada. |

### Escenario principal

1. El propietario abre **Solicitudes**.
2. Identifica una solicitud con estado `PENDIENTE`.
3. Selecciona **Cancelar**.
4. El backend verifica que sea el propietario y que la solicitud siga pendiente.
5. Cambia el estado a `CANCELADA`, guarda la entrada de historial y libera la franja.
6. La interfaz actualiza el estado y confirma que la franja volvió a estar disponible.

### Criterios de aceptación

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-07-CA-01 | La solicitud pertenece al propietario y está `PENDIENTE` | Se confirma **Cancelar** | Se recibe `200`, el estado cambia a `CANCELADA` y la tarjeta deja de mostrar la acción de cancelación. |
| HU-07-CA-02 | La solicitud es de otro propietario | Se intenta cancelarla | Se responde `403`, el estado no cambia y la franja continúa protegida. |
| HU-07-CA-03 | La solicitud ya fue aceptada, rechazada o cancelada | Se intenta cancelarla | Se responde `409`, se conserva el historial y no se libera indebidamente la franja. |
| HU-07-CA-04 | La cancelación fue exitosa | Se consulta nuevamente el detalle del servicio | La franja aparece disponible para una nueva solicitud. |
| HU-07-CA-05 | Ocurre un error al persistir el cambio | Se procesa la cancelación | El cambio de estado, la entrada de historial y la liberación de la franja se mantienen consistentes. |

### Evidencia técnica

- `ServiceRequestControllerTest.cancelsRequestAndReturnsConfirmation`.
- `ServiceRequestControllerTest.cancellationReturnsForbiddenForAnotherOwner`.
- `ServiceRequestControllerTest.cancellationReturnsConflictWhenRequestIsNotPending`.
- La implementación de `RespondServiceRequestService` libera la franja y registra el
  cambio en el historial dentro de una operación transaccional.

---

## 4. Matriz de trazabilidad

| Historia | Requisitos | Pantalla / interacción | API principal | Evidencia automatizada |
| --- | --- | --- | --- | --- |
| HU-01 | RF-01 | Crear cuenta | `POST /registry/owner` | Registro válido, correo duplicado, datos inválidos |
| HU-02 | RF-02 | Iniciar sesión | `POST /auth/login` | Evidencia manual de acceso válido e inválido |
| HU-03 | RF-03, RF-04 | Mis mascotas / Agregar / Eliminar | `POST /registry/pet`, `GET /pets`, `DELETE /registry/pet` | Registro, consulta, propietario inexistente, duplicado |
| HU-04 | RF-05, RF-06 | Servicios / Detalle | `GET /services`, `GET /services/{id}`, `GET /services/{id}/slots/free` | Catálogo, detalle, franjas futuras, servicio inexistente |
| HU-05 | RF-07, RF-08 | Seleccionar mascota y franja / Solicitar | `POST /service-requests` | Creación, mascota ajena, franja ocupada, duplicado, superposición |
| HU-06 | RF-09 | Solicitudes / Ver historial | `GET /service-requests/mine`, `GET /service-requests/{id}/history` | Listado, historial, cuenta no participante, solicitud inexistente |
| HU-07 | RF-10 | Solicitudes / Cancelar | `PATCH /service-requests/{id}/cancel` | Cancelación, propietario ajeno, estado no pendiente |

## 5. Definición de terminado de una historia

Una historia se considera lista para demostración cuando se cumplen todas estas
condiciones:

1. La pantalla permite iniciar la acción y muestra estados de carga, éxito y error.
2. La API valida los datos y las relaciones de propiedad involucradas.
3. El caso exitoso y sus principales excepciones tienen una respuesta verificable.
4. La información queda persistida o revertida de manera consistente.
5. Existe un caso de prueba automatizado o una evidencia funcional local asociada.
6. La historia aparece relacionada con el requisito funcional correspondiente.

## 6. Límites actuales y evolución

- La identificación del propietario todavía viaja como `ownerId` o `accountId` en
  algunas operaciones. La evolución prevista es reemplazarlo por el usuario del token
  JWT cuando se cierre la autenticación.
- La interfaz principal del MVP está enfocada en el propietario. Las operaciones de
  proveedor existen en el dominio y en la API, pero no forman parte del recorrido
  académico principal documentado aquí.
- Los tiempos de respuesta deben registrarse con una medición real del entorno de
  prueba; no se presentan cifras estimadas como evidencia.
