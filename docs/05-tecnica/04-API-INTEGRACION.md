# 5. API e integración

## 5.1 Convenciones

- La API recibe y devuelve JSON.
- Los identificadores se transportan como UUID.
- Las fechas y horas se devuelven en campos separados para facilitar su presentación.
- El frontend incluye `Content-Type: application/json` en las peticiones.
- Los parámetros de propietario se codifican con `encodeURIComponent`.

## 5.2 Endpoints del recorrido principal

| Método | Endpoint | Entrada principal | Resultado |
| --- | --- | --- | --- |
| `POST` | `/registry/owner` | Nombre, correo, teléfono y contraseña | Propietario registrado |
| `POST` | `/auth/login` | Correo y contraseña | Datos básicos del propietario |
| `GET` | `/pets?ownerId={id}` | Identificador del propietario | Lista de mascotas activas |
| `POST` | `/registry/pet` | Propietario y datos de mascota | Mascota registrada |
| `DELETE` | `/registry/pet?petId={id}&ownerId={id}` | Mascota y propietario | Eliminación lógica o confirmación |
| `GET` | `/services` | Categoría opcional | Catálogo de servicios |
| `GET` | `/services/{id}` | Identificador del servicio | Detalle y franjas libres |
| `GET` | `/services/{id}/slots/free` | Servicio | Franjas disponibles |
| `POST` | `/service-requests` | Propietario, mascota y franja | Solicitud pendiente |
| `GET` | `/service-requests/mine?ownerId={id}` | Propietario | Historial propio |
| `PATCH` | `/service-requests/{id}/cancel?ownerId={id}` | Solicitud y propietario | Solicitud cancelada |

## 5.3 Endpoints disponibles para ampliación

| Método | Endpoint | Uso |
| --- | --- | --- |
| `POST` | `/registry/provider` | Registrar proveedor |
| `POST` | `/services` | Publicar servicio |
| `POST` | `/services/{offeringId}/slots` | Crear franja |
| `GET` | `/service-requests/received` | Solicitudes recibidas por proveedor |
| `GET` | `/service-requests/provided` | Solicitudes atendidas por proveedor |
| `GET` | `/service-requests/{id}/history` | Historial de una solicitud |
| `PATCH` | `/service-requests/{id}/accept` | Aceptar solicitud |
| `PATCH` | `/service-requests/{id}/reject` | Rechazar solicitud |

Estos endpoints existen en el backend para soportar la evolución del dominio.

El MVP visual actualmente demuestra principalmente el recorrido del propietario.

## 5.4 Códigos de respuesta

| Código | Significado en PetCare |
| --- | --- |
| `200 OK` | Consulta o actualización exitosa |
| `201 Created` | Registro creado |
| `400 Bad Request` | JSON inválido o datos que no cumplen validación |
| `401 Unauthorized` | Credenciales inválidas o acceso sin autenticación |
| `403 Forbidden` | Operación no permitida para el participante |
| `404 Not Found` | Propietario, mascota, servicio, franja o solicitud inexistente |
| `409 Conflict` | Duplicado, franja ocupada o conflicto de estado |
| `500` | Error no controlado del servidor |

## 5.5 Ejemplo de integración de una solicitud

```text
ServiceDetail
  └── POST /service-requests
       ├── ownerId
       ├── petId
       └── slotId

Backend
  └── CreateServiceRequestService
       ├── verifica propietario y mascota
       ├── verifica franja
       ├── crea solicitud pendiente
       └── conserva consistencia transaccional
```

Si la franja ya fue tomada, el backend responde `409`. `api.js` transforma la respuesta en un error legible y `ServiceDetail` lo muestra sin borrar el estado anterior del formulario.

## 5.6 Proxy y despliegue

En desarrollo local el navegador usa directamente `http://localhost:8081`, el contenedor conserva el puerto interno `8080` y Nginx utiliza ese puerto dentro de la red Compose.

En una entrega servida por Nginx, el navegador solo necesita conocer `/api`; Nginx reenvía esa ruta al nombre interno `backend` dentro de la red Compose.
