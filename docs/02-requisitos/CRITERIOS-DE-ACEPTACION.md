# Criterios de aceptación de PetCare

## 1. Propósito

Este documento reúne, de forma independiente, los criterios que permiten comprobar si cada historia de usuario del MVP de PetCare se comporta como se espera.

La idea es que una persona pueda leer una historia, ejecutar el escenario en la interfaz o en la API y determinar el resultado sin depender de una interpretación personal.

Los criterios no asignan puntajes ni calificaciones.

Cada uno se expresa como una condición verificable con el formato **Dado / Cuando / Entonces**, acompañado por el resultado esperado, la respuesta técnica y la evidencia que debe conservarse.

La referencia funcional de cada historia se encuentra en [`HISTORIAS-DE-USUARIO.md`](HISTORIAS-DE-USUARIO.md).

Los casos PT-01 a PT-07 de la documentación funcional sirven como recorrido resumido para ejecutar estas mismas validaciones de principio a fin.

## 2. Reglas comunes de validación

Antes de revisar una historia se deben tener en cuenta las siguientes reglas del MVP:

- El propietario debe utilizar un correo válido y una contraseña de entre 8 y 72 caracteres
- Una mascota siempre pertenece a un propietario y esa relación se comprueba al crearla y al solicitar un servicio
- Solo se presentan franjas futuras y con estado libre
- Una solicitud nueva se crea en estado `PENDIENTE`
- Una franja de servicio se ocupa dentro de la misma operación que crea la solicitud
- Una franja ocupada no puede reservarse nuevamente, incluso si dos personas intentan hacerlo casi al mismo tiempo
- Una solicitud pendiente puede cancelarse por su propietario y al cancelarla la franja vuelve a estar disponible
- Los cambios de estado deben quedar registrados en el historial de la solicitud
- Los errores deben comunicarse en un lenguaje comprensible y no deben borrar los datos que la persona ya diligenció

## HU-01 · Crear cuenta de propietario

La persona visitante necesita crear una cuenta antes de registrar mascotas o solicitar servicios.

La validación debe comprobar tanto la experiencia del formulario como la regla del backend que impide cuentas duplicadas y evita guardar contraseñas en texto plano.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-01-CA-01 | La persona está en la pestaña **Crear cuenta**, diligencia nombre, correo, teléfono y contraseña válidos, y el correo no existe | Selecciona **Crear cuenta** | La interfaz envía `POST /registry/owner`, recibe `201`, muestra una confirmación clara y permite continuar al inicio de sesión |
| HU-01-CA-02 | Falta un campo obligatorio, el correo no tiene formato válido o la contraseña no cumple la longitud definida | Intenta enviar el formulario | La interfaz impide el envío o el backend responde `400`, indica qué debe corregirse y no crea un propietario incompleto |
| HU-01-CA-03 | Ya existe un propietario o proveedor con el mismo correo | Envía los datos de registro | El backend responde `409`, la interfaz explica que el correo ya está registrado y conserva sin cambios la cuenta existente |
| HU-01-CA-04 | La cuenta se registra correctamente | Se revisa la respuesta y la base de datos | La respuesta contiene el identificador y el mensaje de confirmación, pero nunca expone la contraseña original |
| HU-01-CA-05 | El backend no está disponible durante el registro | La persona confirma el formulario | La interfaz informa que no pudo conectarse, conserva la navegación estable y permite reintentar cuando el servicio esté disponible |

**Evidencia:** captura del formulario válido, captura del mensaje de conflicto y respuesta del endpoint o prueba automatizada de registro y correo duplicado.

## HU-02 · Iniciar sesión

El inicio de sesión debe permitir que un propietario registrado entre a su espacio de trabajo y debe impedir que una credencial incorrecta muestre información privada.

La validación considera el formulario, la respuesta del backend y la navegación posterior.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-02-CA-01 | Existe una cuenta activa y la contraseña coincide con el correo | La persona envía el formulario de inicio de sesión | El backend responde `200`, la aplicación conserva los datos mínimos de la cuenta y muestra la pantalla **Inicio** |
| HU-02-CA-02 | El correo no existe o la contraseña no coincide | La persona intenta ingresar | El acceso se rechaza con un mensaje comprensible y no se muestran mascotas, solicitudes ni datos de otra cuenta |
| HU-02-CA-03 | Falta el correo o la contraseña no cumple la longitud mínima | Se envía el formulario | La interfaz señala la corrección necesaria y no genera una petición innecesaria al backend |
| HU-02-CA-04 | La sesión de trabajo está activa | La persona navega por **Mis mascotas**, **Servicios** o **Solicitudes** | Cada pantalla utiliza el propietario actual para consultar sus datos y no reemplaza la cuenta con información de otra persona |
| HU-02-CA-05 | La persona selecciona **Salir** | Confirma la salida del sistema | Se elimina la sesión local, se regresa al acceso y las pantallas privadas dejan de estar disponibles hasta iniciar sesión nuevamente |

**Evidencia:** captura de acceso válido, captura de credenciales rechazadas y prueba del recorrido de navegación después de iniciar sesión.

## HU-03 · Gestionar mascotas

El propietario necesita mantener una lista de mascotas para poder asociarlas a una solicitud.

El criterio no se limita a que aparezca una tarjeta en pantalla: también debe comprobar que la mascota se guarda con su propietario, que no se aceptan datos inválidos y que el historial se protege antes de eliminar.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-03-CA-01 | Existe un propietario y el nombre, tipo y edad de la mascota son válidos | Envía el formulario de registro | El backend responde `201`, crea el identificador y la mascota aparece en **Mis mascotas** |
| HU-03-CA-02 | El propietario no existe o el identificador enviado no es válido | Intenta registrar una mascota | El backend responde `404` o `400`, no crea una mascota sin dueño y la interfaz muestra la causa de la operación fallida |
| HU-03-CA-03 | Ya existe una mascota con el mismo nombre normalizado para el propietario | Intenta registrar otra mascota con ese nombre | El backend responde `409`, mantiene el registro original y evita duplicar la tarjeta en el listado |
| HU-03-CA-04 | El propietario consulta sus mascotas | Abre o actualiza **Mis mascotas** | Solo se presentan las mascotas relacionadas con la cuenta activa y se muestra un estado vacío si todavía no hay registros |
| HU-03-CA-05 | La mascota no tiene solicitudes que deban conservarse | Confirma la acción **Eliminar** | Se ejecuta `DELETE /registry/pet`, el backend responde `204` y la mascota desaparece del listado |
| HU-03-CA-06 | La mascota tiene solicitudes asociadas o el backend impide eliminarla | Confirma la acción **Eliminar** | El sistema conserva la mascota, protege el historial y comunica por qué no puede retirarse |
| HU-03-CA-07 | La mascota pertenece a otro propietario | Se intenta utilizar su identificador al solicitar un servicio | El backend responde `403`, no permite asociar la solicitud y no revela información de la mascota ajena |

**Evidencia:** capturas de registro y listado, prueba de mascota duplicada, prueba de eliminación permitida y mensaje de conservación del historial.

## HU-04 · Consultar servicios y franjas disponibles

El catálogo debe ayudar a tomar una decisión real.

Por eso la disponibilidad no se trata como texto estático: el detalle consulta el backend y presenta únicamente las franjas futuras que todavía pueden ser solicitadas.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-04-CA-01 | El backend devuelve servicios disponibles | La persona abre **Servicios** | La interfaz presenta cada servicio con nombre, categoría, precio y descripción, sin inventar tarjetas cuando la respuesta está vacía |
| HU-04-CA-02 | La persona selecciona un servicio existente | Pulsa **Ver detalle y franjas** | Se muestran descripción, condiciones, precio, proveedor y la lista de franjas que devuelve el backend |
| HU-04-CA-03 | Existen franjas futuras en estado `LIBRE` | Se consulta el detalle | Cada opción muestra fecha, hora de inicio y hora de finalización, y se presenta ordenada cronológicamente |
| HU-04-CA-04 | No existen franjas libres o todas fueron reservadas | Se consulta el detalle | La pantalla muestra `No hay franjas libres`, informa cuántas opciones quedan disponibles y no permite continuar sin una selección válida |
| HU-04-CA-05 | La persona pulsa una franja disponible | Selecciona la opción | La franja queda visualmente marcada como seleccionada, aparece el formulario de mascota y la persona puede cambiar de opción sin recargar la pantalla |
| HU-04-CA-06 | Otra persona ocupa la franja antes de confirmar | Se vuelve a consultar la disponibilidad o se intenta solicitar | La interfaz sincroniza la lista con el backend, retira la franja ocupada y comunica el conflicto sin dejar una opción falsa seleccionada |
| HU-04-CA-07 | El identificador del servicio no existe | Se solicita su detalle | El backend responde `404` y la interfaz informa que el servicio no fue encontrado |

**Evidencia:** captura del catálogo, captura del detalle con una franja marcada y captura del estado sin disponibilidad.

## HU-05 · Solicitar una franja para una mascota

La solicitud es el núcleo del MVP.

El resultado correcto exige que la mascota sea del propietario, que la franja siga libre y que la creación de la solicitud y la ocupación de la franja sean coherentes entre sí.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-05-CA-01 | El propietario, la mascota y la franja libre son válidos | Selecciona la mascota y confirma **Solicitar franja** | El backend responde `201`, crea la solicitud en `PENDIENTE`, devuelve el detalle de la reserva y retira la franja de la disponibilidad |
| HU-05-CA-02 | No se ha seleccionado ninguna franja | Intenta enviar la solicitud | La interfaz bloquea el envío y solicita elegir una opción disponible antes de continuar |
| HU-05-CA-03 | La mascota pertenece a otro propietario | Se envía la solicitud con esa mascota | El backend responde `403`, no crea la solicitud y mantiene la franja libre |
| HU-05-CA-04 | La franja está ocupada, ya comenzó o fue retirada por otra solicitud | Se intenta reservarla | El backend responde `409`, no duplica la reserva y la interfaz actualiza la disponibilidad |
| HU-05-CA-05 | La mascota ya tiene un servicio activo con horario superpuesto | Se confirma una segunda solicitud para el mismo horario | El backend responde `409`, explica el conflicto de agenda y conserva la primera solicitud |
| HU-05-CA-06 | Falta un identificador o la mascota, servicio o franja no existe | Se envía la petición | El backend responde `400` o `404`, no persiste datos incompletos y la interfaz conserva el contexto para corregirlo |
| HU-05-CA-07 | Ocurre un error durante la transacción | Se procesa la solicitud | La creación y la ocupación se revierten juntas, de modo que no queda una franja ocupada sin una solicitud válida |

**Evidencia:** captura de franja seleccionada, confirmación de solicitud, historial y respuesta `409` al intentar reservar una franja ocupada.

## HU-06 · Consultar solicitudes e historial

El historial permite comprobar que el sistema no solo registra una acción aislada, sino que conserva el estado de cada solicitud y lo relaciona con la cuenta que la creó.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-06-CA-01 | El propietario tiene solicitudes registradas | Abre **Solicitudes** | Se presentan únicamente sus solicitudes con servicio, mascota, fecha, hora y estado actual |
| HU-06-CA-02 | El propietario todavía no tiene solicitudes | Abre **Solicitudes** | Se muestra un estado vacío con una acción clara para consultar servicios |
| HU-06-CA-03 | Existen varias solicitudes | Se carga el listado | Las solicitudes aparecen ordenadas desde la franja más reciente hasta la más antigua |
| HU-06-CA-04 | La solicitud existe y la cuenta participa como propietario o proveedor | Consulta su historial | Se muestran los cambios de estado, fecha, motivo cuando existe, servicio y mascota relacionados |
| HU-06-CA-05 | La cuenta no participa en la solicitud | Intenta consultar el historial | El backend responde `403` y no expone datos de otra cuenta |
| HU-06-CA-06 | La solicitud no existe | Se consulta su historial | El backend responde `404` y la interfaz informa que no fue encontrada |
| HU-06-CA-07 | La solicitud cambia de estado | Se vuelve a consultar el historial | La nueva entrada aparece sin borrar las anteriores y conserva la secuencia de cambios |

**Evidencia:** captura del historial con solicitud pendiente, captura después de cancelar y consulta de una solicitud que no pertenece a la cuenta.

## HU-07 · Cancelar una solicitud pendiente

La cancelación debe ser segura y visible.

No basta con cambiar una etiqueta en la interfaz: el backend debe validar al propietario, conservar el historial y liberar la franja para que pueda ser elegida nuevamente.

| Código | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| HU-07-CA-01 | La solicitud pertenece al propietario y está en `PENDIENTE` | Confirma **Cancelar** | El backend responde `200`, cambia el estado a `CANCELADA`, registra el cambio y la interfaz retira la acción de cancelación |
| HU-07-CA-02 | La solicitud pertenece a otro propietario | Intenta cancelarla | El backend responde `403`, conserva el estado original y no libera la franja |
| HU-07-CA-03 | La solicitud ya está aceptada, rechazada o cancelada | Intenta cancelarla | El backend responde `409`, conserva el historial y evita liberar una franja de forma indebida |
| HU-07-CA-04 | La cancelación termina correctamente | Se vuelve a abrir el detalle del servicio | La franja aparece nuevamente como disponible y puede seleccionarse para otra solicitud |
| HU-07-CA-05 | Ocurre un fallo al persistir el cambio | Se procesa la cancelación | El estado, la entrada de historial y la disponibilidad permanecen consistentes, sin completar solo una parte de la operación |
| HU-07-CA-06 | La persona confirma la cancelación desde la interfaz | Se procesa la acción | La pantalla muestra una confirmación en español y actualiza el listado sin obligar a cerrar sesión |

**Evidencia:** captura de solicitud pendiente, confirmación de cancelación, estado `CANCELADA` y nueva consulta donde la franja vuelve a estar libre.

## 3. Relación con las pruebas del MVP

| Caso | Historias relacionadas | Comprobación principal |
| --- | --- | --- |
| PT-01 | HU-01 | Crear propietario y comprobar respuesta `201` |
| PT-02 | HU-03 | Registrar y consultar mascota |
| PT-03 | HU-04 y HU-05 | Seleccionar una franja libre y crear solicitud |
| PT-04 | HU-05 | Intentar una reserva ocupada y comprobar `409` |
| PT-05 | HU-06 | Consultar solicitudes e historial |
| PT-06 | HU-07 | Cancelar una solicitud pendiente |
| PT-07 | HU-07 y HU-05 | Volver a seleccionar la franja liberada |

Los resultados reales deben registrarse en [`docs/06-evidencias/VERIFICACION-LOCAL.md`](../06-evidencias/VERIFICACION-LOCAL.md).

Las respuestas esperadas no sustituyen la evidencia: después de ejecutar el recorrido se debe indicar qué ocurrió en pantalla, qué respuesta HTTP se recibió y si el caso quedó aprobado o requiere corrección.
