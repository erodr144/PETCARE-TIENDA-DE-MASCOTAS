# Guía de revisión de PetCare

Esta guía está pensada para que la profesora pueda clonar el repositorio y recorrer el MVP sin depender de explicaciones adicionales.

## 1. Levantar la aplicación

Desde la raíz del proyecto:

```bash
bash ./deploy/scripts/up-local.sh
podman ps
```

Abre `http://localhost:5173`.

Deben estar disponibles el frontend, el backend y la base de datos PostgreSQL.

Si ya hay contenedores antiguos usando los puertos `5173` o `8080`, deben detenerse antes de iniciar el entorno nuevo.

No se debe borrar el volumen de PostgreSQL durante esta limpieza.

## 2. Recorrer el flujo principal

1. Entra a **Crear cuenta** y registra un propietario.
2. Abre **Mis mascotas** y agrega una mascota con nombre, tipo y edad.
3. Entra a **Servicios** y selecciona **Ver detalle y franjas**.
4. Elige una franja libre, selecciona la mascota y pulsa **Solicitar**.
5. Entra a **Solicitudes** y verifica el estado **Pendiente**.
6. Pulsa **Cancelar**, confirma la acción y revisa que el estado cambie a **Cancelada**.
7. Regresa al detalle del servicio y confirma que la franja esté disponible nuevamente.

## 3. Casos que conviene demostrar

| Caso | Resultado esperado |
|---|---|
| Datos incompletos | La pantalla indica qué campo requiere corrección. |
| Mascota repetida | El backend responde con un conflicto en español. |
| Franja ocupada | La segunda solicitud responde `409` y la interfaz actualiza las franjas. |
| Solicitud cancelada | La franja vuelve a estar libre y el historial conserva la cancelación. |
| Error de conexión | La interfaz mantiene la pantalla y muestra un mensaje comprensible. |

## 4. Registro de resultados

Para cada caso se registra fecha, ambiente, datos usados, respuesta observada y captura.

La tabla relaciona el caso con la evidencia que se presenta en el informe.

| Caso | Evidencia mínima |
| --- | --- |
| Crear cuenta | Pantalla de confirmación o respuesta HTTP |
| Registrar mascota | Mascota visible en el listado |
| Solicitar franja | Solicitud pendiente e identificación de la franja |
| Conflicto `409` | Mensaje de conflicto y franja sin duplicar |
| Cancelar | Estado cancelado e historial conservado |
| Reintentar | Franja nuevamente disponible |

## 5. API principal

- `POST /registry/owner`: registra el propietario.
- `POST /registry/pet`: registra una mascota.
- `GET /pets?ownerId=...`: lista las mascotas del propietario.
- `DELETE /registry/pet?petId=...&ownerId=...`: elimina lógicamente una mascota.
- `GET /services`: lista los servicios.
- `GET /services/{id}`: muestra el detalle de un servicio.
- `GET /services/{id}/slots/free`: consulta las franjas libres.
- `POST /service-requests`: crea una solicitud.
- `GET /service-requests/mine?ownerId=...`: muestra el historial.
- `PATCH /service-requests/{id}/cancel?ownerId=...`: cancela una solicitud pendiente.

## 6. Evidencias para el informe

Captura, como mínimo, estas pantallas:

1. Inicio de sesión y registro.
2. Inicio del propietario.
3. Mis mascotas con una mascota registrada.
4. Catálogo y detalle de servicios.
5. Selección de una franja.
6. Confirmación de una solicitud.
7. Historial y cancelación.
8. `podman ps` con los servicios activos.

El prototipo editable se revisa en [PetCare · Wireframes en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1), el recorrido navegable se revisa en [Prototipo navegable de PetCare](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1).

## 7. Alcance de la verificación

La verificación local se concentra en el recorrido del MVP, la disponibilidad de franjas, la creación de solicitudes, la cancelación y la ejecución de las pruebas automatizadas.

El procedimiento completo está en [VERIFICACION-LOCAL.md](../06-evidencias/VERIFICACION-LOCAL.md), donde se relacionan los comandos, los casos y los componentes que participan en cada resultado.

No se deben publicar archivos `.env`, contraseñas, tokens ni datos personales reales.
