# Verificación local de PetCare

Este documento describe la forma reproducible de revisar la aplicación y relaciona
cada comprobación con el componente que participa en el resultado. La verificación
se ejecuta con el mismo código que se entrega, utiliza datos locales y no requiere
publicar el sistema ni exponer credenciales.

## 1. Entorno de revisión

| Elemento | Configuración |
| --- | --- |
| Ejecución | Podman Compose |
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8081` |
| Base de datos | PostgreSQL 17 dentro del entorno Compose |
| Persistencia | Volúmenes locales de PostgreSQL, Maven y compilación del backend |
| Datos | Registros de demostración generados por el backend en el entorno local |

El archivo `compose.yaml` inicia la base de datos, el backend y el frontend en ese
orden lógico. La base de datos tiene una comprobación de salud, el backend espera esa
condición y el frontend queda disponible cuando sus dependencias se encuentran
activas.

## 2. Comprobación del repositorio

El repositorio mantiene separados el código, la documentación y los archivos de
configuración de ejemplo. El archivo `.env` está excluido por `.gitignore`, los
secretos no se escriben en Markdown y los artefactos generados como `target`, `dist`
y `node_modules` no forman parte del control de versiones.

La documentación se enlaza desde `docs/README.md`, cada ruta referenciada existe en
el proyecto y las capturas de diseño se conservan dentro de `docs/03-diseno/`.

## 3. Inicio reproducible

Desde la raíz del repositorio se ejecuta:

    bash ./deploy/scripts/up-local.sh

El script crea `.env` a partir de `.env.example` cuando todavía no existe, construye
las imágenes y levanta los tres servicios. Después se abre:

    http://localhost:5173

Para detener el entorno sin borrar los datos persistidos se ejecuta:

    bash ./deploy/scripts/down-local.sh

## 4. Verificación automática

La comprobación integrada se ejecuta con:

    bash ./deploy/scripts/verify-local.sh

El script comprueba que el frontend responda, que el backend publique el catálogo,
que el detalle de un servicio contenga franjas disponibles y que la batería de
pruebas del backend termine correctamente dentro de su contenedor.

La construcción independiente del frontend se ejecuta con:

    cd frontend
    pnpm install --frozen-lockfile
    pnpm run build

La batería específica del frontend se ejecuta con:

    cd frontend
    pnpm install --frozen-lockfile
    pnpm test
    pnpm run test:coverage

La configuración de Vitest utiliza `jsdom` para montar los componentes de React,
Testing Library para interactuar con los controles visibles y mocks del cliente HTTP
para separar la prueba de la interfaz de la disponibilidad de la API. La suite cubre
el inicio de sesión, el registro, el modo demo, la sesión guardada, la navegación,
las mascotas, el catálogo de servicios, la disponibilidad, la creación y cancelación
de solicitudes, los errores del backend y la traducción de errores de red.

El umbral mínimo está fijado en 85% para líneas, statements, funciones y ramas. En
la ejecución local del 2 de diciembre de 2026 se obtuvieron 26 pruebas exitosas,
97,43% de líneas y statements, 95,74% de funciones y 88,93% de ramas. El directorio
`frontend/coverage/` se conserva como artefacto local opcional y está excluido del
control de versiones para no mezclar reportes generados con el código fuente.

La batería del backend se ejecuta dentro de su carpeta con:

    cd backend
    ./mvnw -B test

El flujo de integración continua repite estas dos comprobaciones en GitHub Actions
para las ramas de trabajo y para `main`.

## 5. Casos funcionales del MVP

| Caso | Acción | Resultado esperado | Componente relacionado |
| --- | --- | --- | --- |
| PT-01 | Crear propietario | La cuenta se registra y responde `201` sin exponer la contraseña | `AuthController`, `RegisterOwnerService` |
| PT-02 | Registrar mascota | La mascota queda asociada al propietario y aparece en el listado | `PetController`, `RegisterPetService` |
| PT-03 | Solicitar franja libre | Se crea una solicitud `PENDIENTE` y la franja deja de estar disponible | `ServiceRequestController`, `CreateServiceRequestService` |
| PT-04 | Solicitar franja ocupada | El backend rechaza la operación con `409` y no duplica la solicitud | Regla de disponibilidad y transacción de solicitud |
| PT-05 | Consultar historial | El propietario consulta sus solicitudes con estado, servicio y mascota | `GetServiceRequestHistoryService` |
| PT-06 | Cancelar solicitud | La solicitud cambia a `CANCELADA` y la franja vuelve a estar disponible | `ServiceRequestController`, regla de cancelación |
| PT-07 | Solicitar nuevamente | La franja liberada puede seleccionarse en una nueva solicitud | Consulta de disponibilidad y persistencia |

Estos casos representan el flujo funcional que se puede demostrar desde la interfaz,
la API y la base de datos local. Los estados `PENDIENTE` y `CANCELADA` son estados
propios del dominio, no marcadores de documentación.

## 6. Recorrido manual de la demostración

1. Crear una cuenta desde **Crear cuenta**.
2. Iniciar sesión con la cuenta creada.
3. Entrar a **Mis mascotas** y registrar una mascota.
4. Abrir **Servicios** y consultar el detalle de un servicio.
5. Seleccionar una franja libre y escoger la mascota.
6. Confirmar la solicitud y revisar el mensaje de resultado.
7. Entrar a **Solicitudes** y comprobar el estado de la reserva.
8. Cancelar la solicitud y comprobar que la franja se presenta disponible otra vez.
9. Intentar solicitar nuevamente la franja para comprobar el ciclo completo.

## 7. Revisión de usabilidad

La guía de usabilidad utiliza el mismo recorrido y registra observaciones sin guardar
datos personales. La matriz de registro se encuentra en la entrega consolidada y se
organiza por tarea, dificultad observada, ayuda solicitada y decisión de diseño. La
aplicación queda preparada para comparar sesiones sin modificar la información del
usuario ni convertir una observación aislada en una conclusión general.

## 8. Diagnóstico de fallos

Para revisar el estado de los servicios se utilizan:

    podman ps

Para consultar los registros de la aplicación se utilizan:

    podman logs --tail=100 petcare-backend
    podman logs --tail=100 petcare-frontend

Si el frontend no carga, se revisa primero que `petcare-frontend` publique el puerto
5173 y que el backend publique el puerto 8081. Dentro de la red Compose el servicio
mantiene el puerto interno 8080. Si el backend no inicia, se revisa la
salud de `petcare-db` y las variables de conexión definidas en `.env`.

## 9. Evidencias visuales

Las capturas que acompañen el informe deben conservar nombres descriptivos y mostrar
la misma versión del código que se revisó. Se recomienda mantener la siguiente
secuencia:

    01-login.png
    02-registro-cuenta.png
    03-mis-mascotas.png
    04-servicios.png
    05-detalle-franjas.png
    06-solicitud-creada.png
    07-historial-cancelacion.png
    08-contenedores-activos.png

No se deben publicar contraseñas, tokens, correos personales ni datos que permitan
identificar a una persona. El registro de verificación documenta el procedimiento y
los criterios de resultado, mientras las capturas sirven como evidencia visual del
recorrido ejecutado.
