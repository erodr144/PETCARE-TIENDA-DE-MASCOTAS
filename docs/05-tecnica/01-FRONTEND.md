# Frontend de PetCare

## 1. Presentación general

El frontend es la parte de PetCare que ve y utiliza la persona propietaria de una mascota, su función es presentar la información de forma clara, recibir los datos de los formularios, enviar las operaciones al backend y mostrar los resultados de cada acción.

Una persona puede entrar al sistema, crear una cuenta, iniciar sesión, registrar sus mascotas, buscar un servicio, consultar las franjas libres, escoger una franja, seleccionar la mascota que recibirá el servicio, enviar la solicitud y revisar el historial de solicitudes.

La interfaz no guarda reglas de negocio críticas, no consulta PostgreSQL directamente y no decide por sí sola si una franja está disponible, esas responsabilidades pertenecen al backend, el frontend muestra la disponibilidad que recibe, solicita una operación y reacciona al resultado.

## 2. Tecnología utilizada

| Elemento | Implementación | Propósito |
| --- | --- | --- |
| Biblioteca de interfaz | React 19.3.1 | Construir componentes reutilizables y actualizar la pantalla |
| Lenguaje | JavaScript con módulos ES | Programar eventos, estados y comunicación |
| Herramienta de build | Vite 8.4.0 | Servidor de desarrollo y compilación rápida |
| Gestor de paquetes | pnpm 10.14.0 | Instalar dependencias y ejecutar scripts |
| Renderizado | React DOM | Montar la aplicación en el navegador |
| Estilos | CSS propio | Diseño visual, responsive y estados |
| Servidor del build | Nginx 1.27 Alpine | Entregar los archivos compilados |
| Contenedores | Podman Compose | Ejecutar frontend, backend y base de datos |

React se utiliza como la tecnología principal para construir la interfaz, Vite administra el entorno de desarrollo y la compilación, pnpm administra las dependencias, CSS define la apariencia sin incorporar una biblioteca de componentes externa.

Las dependencias declaradas en `frontend/package.json` son React, React DOM, Vite y el plugin de React para Vite, el proyecto no depende de una librería externa de estado global, de un router externo ni de una biblioteca de estilos, porque el flujo del MVP se mantiene dentro de una sola aplicación controlada por componentes.

## 3. Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| `frontend/index.html` | Contiene el elemento raíz donde React monta la aplicación |
| `frontend/src/main.jsx` | Inicia React y activa `React.StrictMode` |
| `frontend/src/App.jsx` | Contiene la composición de pantallas, estados y eventos del MVP |
| `frontend/src/api.js` | Centraliza las peticiones HTTP y la traducción de errores |
| `frontend/styles.css` | Define los estilos generales y los componentes visuales |
| `frontend/availability.css` | Define la presentación y el foco de las franjas |
| `frontend/vite.config.js` | Configura el plugin React, el host y el puerto de Vite |
| `frontend/package.json` | Declara scripts, versión de pnpm y dependencias |
| `frontend/public/img/petCareLogo.png` | Imagen de la marca utilizada por la interfaz |
| `frontend/Dockerfile` | Compila la interfaz y la entrega mediante Nginx |
| `frontend/nginx.conf` | Sirve la aplicación y reenvía las peticiones de API |

## 4. Inicio de la aplicación

El navegador carga `index.html`, allí se encuentra el elemento con identificador `root`, `main.jsx` obtiene ese elemento y lo entrega a `createRoot`, React renderiza `App` dentro de ese espacio y `React.StrictMode` ayuda a detectar problemas durante el desarrollo.

El flujo inicial depende de la información guardada en el navegador, si existe la clave `petcare_owner`, se muestra el panel principal, si no existe, se muestra `AuthScreen`, esta decisión permite que el usuario conserve la sesión visual después de actualizar la página.

```text
index.html
    ↓
main.jsx
    ↓
App
    ├── AuthScreen cuando no existe propietario
    └── Dashboard cuando existe propietario
```

## 5. Árbol de componentes

```text
App
├── AuthScreen
│   ├── Logo
│   └── Notice
└── Dashboard
    ├── Home
    ├── Pets
    ├── Services
    │   └── ServiceDetail
    ├── History
    ├── Logo
    └── Notice
```

La aplicación utiliza componentes funcionales, cada componente utiliza hooks de React cuando necesita controlar estado, ejecutar una consulta al iniciar, calcular una lista filtrada o reaccionar a una selección.

## 6. Componente `App`

`App` es el punto de entrada funcional de la interfaz, inicializa el estado `owner` utilizando la función `loadJson`, esa función intenta leer información de `localStorage` y si no encuentra datos devuelve `null`.

Cuando la autenticación termina, `authenticated` actualiza el estado de React y guarda el propietario en `petcare_owner`, el cambio de estado provoca el renderizado del `Dashboard` sin que el navegador tenga que recargar la página.

El componente no conoce los detalles de cada pantalla, únicamente decide cuál es la experiencia inicial según exista o no una sesión visual.

## 7. Componente `AuthScreen`

`AuthScreen` contiene las pestañas de inicio de sesión y creación de cuenta, el estado `tab` define cuál formulario se muestra, el estado `error` contiene el mensaje que se presenta a la persona y el estado `busy` evita enviar varias veces el mismo formulario mientras el backend responde.

En el inicio de sesión se utiliza `POST /auth/login`, el cuerpo contiene el correo y la contraseña, en el registro se utiliza `POST /registry/owner`, el cuerpo contiene nombre, correo, teléfono y contraseña.

Los campos utilizan etiquetas visibles, tipo de entrada adecuado, límites de longitud, `required`, validación básica del navegador y mensajes de ayuda, esto permite detectar errores sencillos antes de enviar la petición.

El botón de modo demo no llama al backend, crea un propietario temporal con `demo`, permite recorrer la interfaz y conserva las mascotas de demostración en `petcare_demo_pets`, esta alternativa sirve para revisar el diseño sin modificar la base de datos.

## 8. Componente `Dashboard`

`Dashboard` es el contenedor de la experiencia autenticada, mantiene el estado `section`, con ese valor decide si se muestra `Home`, `Pets`, `Services` o `History`.

La navegación utiliza botones, cada botón llama a `navigate`, la función cambia la sección y limpia los mensajes temporales, cuando la persona selecciona iniciar sesión o crear cuenta, se elimina la sesión visual para volver a `AuthScreen`.

El encabezado utiliza la marca PetCare, presenta los accesos Inicio, Mis mascotas, Servicios, Solicitudes y Salir, la clase `active` permite identificar visualmente la sección actual.

## 9. Componente `Home`

`Home` muestra un saludo con el nombre del propietario y tres accesos principales, Mis mascotas, Servicios y Solicitudes.

La pantalla funciona como un punto de orientación, no realiza consultas ni modifica datos, delega las acciones a las pantallas especializadas mediante la función `navigate`.

## 10. Componente `Pets`

`Pets` permite consultar, registrar y eliminar mascotas, al cargar una cuenta real utiliza `useEffect` para ejecutar `GET /pets?ownerId={id}`, el resultado se guarda en el estado `pets` y se representa mediante tarjetas.

El formulario de registro recoge nombre, tipo, edad y descripción, el tipo se selecciona desde la lista `PET_TYPES`, la información se convierte en el objeto esperado por el backend y se envía mediante `POST /registry/pet`.

La eliminación solicita confirmación mediante `window.confirm`, después envía `DELETE /registry/pet` con el identificador de la mascota y el propietario, cuando el backend responde correctamente se retira la tarjeta de la pantalla.

Cuando la persona utiliza el modo demo, el componente no realiza peticiones, agrega y elimina datos en el estado local, la clave `petcare_demo_pets` permite conservar el contenido durante la sesión del navegador.

El componente utiliza `loading`, `error`, `busy` y `showForm`, estos estados separan la carga de datos, los errores, el bloqueo temporal del botón y la visibilidad del formulario.

## 11. Componente `Services`

`Services` carga el catálogo de servicios mediante `GET /services`, guarda los resultados en `services` y mantiene el texto de búsqueda en `search`.

La función `filtered` utiliza `useMemo`, combina el nombre y la categoría de cada servicio y compara el resultado con el texto escrito, de esta manera la búsqueda se realiza en memoria sobre los datos recibidos y no necesita enviar una petición por cada tecla.

Cada tarjeta muestra nombre, categoría, precio y descripción, el botón de detalle llama a `openService`, esa función solicita `GET /services/{id}` y guarda la respuesta en `selected`.

La consulta del detalle se mantiene separada de la consulta del catálogo, porque el detalle incluye información adicional como condiciones y franjas libres.

## 12. Componente `ServiceDetail`

`ServiceDetail` implementa el flujo más importante del frontend, consultar disponibilidad, escoger una franja y crear una solicitud.

El estado `slots` contiene las franjas libres recibidas del backend, el estado `slotId` contiene la franja que la persona escogió y el estado `pets` contiene las mascotas que pueden asociarse a la solicitud.

Cuando cambia el servicio seleccionado, el `useEffect` sincroniza `slots` con `service.freeSlots`, esta actualización evita que la pantalla conserve una disponibilidad anterior cuando se abre otro servicio.

Cada franja se muestra como un botón accesible, contiene fecha, hora inicial, hora final y estado visual de selección, la clase `selected` indica la opción escogida y `aria-pressed` comunica ese estado a las tecnologías de asistencia.

Después de escoger una franja en una cuenta real, el componente consulta las mascotas del propietario mediante `GET /pets`, luego muestra el formulario para seleccionar una mascota.

Al enviar el formulario se ejecuta `POST /service-requests` con `ownerId`, `petId` y `slotId`, cuando la operación termina correctamente la franja se elimina del estado visual y se muestra un aviso de éxito.

Si el backend responde `409 Conflict`, significa que la franja dejó de estar libre o que existe una operación incompatible, el componente conserva el mensaje, ejecuta `refreshAvailability`, vuelve a consultar el servicio y retira la selección si la franja ya no aparece disponible.

Esta decisión es importante porque la interfaz puede mostrar información que cambió entre la consulta y el clic, la validación definitiva siempre pertenece al backend.

Si se utiliza el modo demo y se selecciona una franja, la pantalla solicita iniciar sesión o crear una cuenta antes de continuar.

No se simula una solicitud persistente que el backend no pueda conocer.

El demo permite consultar el catálogo, abrir el detalle y marcar visualmente una franja, pero no permite crear ni cancelar solicitudes.

## 13. Componente `History`

`History` consulta `GET /service-requests/mine?ownerId={id}`, representa cada solicitud con el nombre del servicio, la mascota, la fecha, la hora y una etiqueta de estado.

La función `requestStatus` transforma los valores técnicos `PENDIENTE`, `ACEPTADO`, `RECHAZADO` y `CANCELADA` en textos comprensibles para la interfaz.

La acción de cancelar solo aparece cuando la solicitud está pendiente, la persona confirma la operación y el componente envía `PATCH /service-requests/{id}/cancel?ownerId={id}`.

Después de cancelar, el estado local cambia a `CANCELADA` y se muestra un mensaje que informa que la franja volvió a estar disponible, la liberación efectiva la realiza el backend.

## 14. Cliente HTTP `api.js`

El archivo `frontend/src/api.js` evita repetir la configuración de `fetch` en cada componente, recibe una ruta y opciones, agrega el encabezado `Content-Type`, ejecuta la petición, interpreta la respuesta como JSON y convierte una respuesta no exitosa en una excepción legible.

La URL base se determina en el siguiente orden, primero se revisa la clave `petcare_api_url`, después se comprueba si el navegador está en `localhost` o `127.0.0.1`, en ese caso se utiliza `http://localhost:8081`, finalmente, si la aplicación se sirve desde otro entorno, se utiliza `/api`.

```text
localhost
    → http://localhost:8081

Servidor interno con Nginx
    → /api
    → proxy interno hacia backend:8080
```

Cuando existe un error de red se muestra un mensaje que indica que el backend no está disponible, cuando existe una respuesta HTTP de error el cliente intenta utilizar los campos `detail`, `message` o `title`, si ninguno existe muestra el código de estado.

## 15. Estados de interfaz

La interfaz diferencia varios estados para que la persona conozca qué está ocurriendo, el estado de carga muestra mensajes como `Cargando mascotas` o `Cargando detalle`, el estado vacío informa que todavía no existen registros, el estado de error presenta el problema y el estado de éxito confirma una operación completada.

| Estado | Ejemplo | Comportamiento |
| --- | --- | --- |
| Carga | `Cargando servicios` | Evita interpretar una lista todavía incompleta |
| Vacío | `Aún no tienes mascotas registradas` | Orienta hacia la siguiente acción |
| Error | Conflicto de franja | Muestra el problema y sincroniza disponibilidad |
| Éxito | `Solicitud creada` | Confirma el resultado de la operación |
| Ocupado | `Procesando` o `Guardando` | Evita envíos duplicados |
| Seleccionado | Franja con clase `selected` | Permite identificar la opción escogida |

## 16. Diseño visual

Los estilos se encuentran en `styles.css` y `availability.css`, se utilizan variables CSS para mantener los colores y las reglas principales en un solo lugar.

| Variable | Valor | Uso |
| --- | --- | --- |
| `--primary` | `#134e4a` | Navegación, botones y marca |
| `--primary-dark` | `#003633` | Estado hover del botón principal |
| `--accent` | `#e07a5f` | Color de apoyo y foco visible |
| `--surface` | `#ffffff` | Tarjetas y paneles |
| `--muted` | `#66716f` | Texto secundario |
| `--border` | `#cbd5d1` | Bordes de campos y tarjetas |
| `--danger` | `#ba1a1a` | Acciones destructivas y errores |
| `--success` | `#1b5e43` | Confirmaciones |

La tipografía principal es Plus Jakarta Sans, el tamaño base es de dieciséis píxeles y el interlineado es de uno punto cinco, los controles tienen bordes redondeados, las tarjetas utilizan fondo blanco, borde sutil y sombra ligera, los botones principales utilizan el color primario y los botones secundarios utilizan fondo blanco con borde primario.

La pantalla de autenticación utiliza dos columnas en pantallas amplias, el panel de marca queda a la izquierda y el formulario a la derecha, en pantallas pequeñas se transforma en una sola columna mediante media queries.

El panel principal utiliza una barra superior, un área de contenido con ancho máximo, tarjetas adaptables, botones agrupados y mensajes de estado, los servicios y las mascotas se organizan en una cuadrícula que se adapta al ancho disponible.

## 17. Accesibilidad y experiencia de uso

Los formularios utilizan `label` asociado a cada campo, los controles tienen nombres comprensibles, los errores se muestran mediante `role="alert"`, las franjas se representan como botones, la franja activa usa `aria-pressed` y el foco de teclado se hace visible con `:focus-visible`.

Los textos no dependen únicamente del color, los estados utilizan etiquetas escritas como Pendiente, Aceptada, Rechazada y Cancelada, los botones contienen acciones directas y los mensajes indican qué puede hacer la persona después.

La interfaz utiliza tamaños flexibles, separación entre controles, campos con foco visible y una estructura responsive, estas decisiones facilitan el uso en pantallas amplias y pequeñas.

## 18. Pruebas automáticas y cobertura

Para revisar la interfaz se utiliza un navegador simulado y se hacen las mismas acciones que haría una persona, como escribir en los campos, cambiar de pantalla, seleccionar una franja y enviar una solicitud.

La prueba no necesita una base de datos ni un túnel activo, porque las respuestas del cliente HTTP se controlan durante la ejecución.

La prueba de la pantalla principal revisa el inicio de sesión, el registro, el modo demo, la sesión guardada, la navegación, las mascotas, los servicios, las franjas, las solicitudes, la cancelación y los mensajes de error.

También hay una prueba separada para revisar las respuestas JSON, los errores HTTP, las respuestas vacías, los fallos de conexión y los tiempos de espera.

Para repetir la revisión se ejecutan estos comandos.

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm test
pnpm run test:coverage
pnpm run build
```

Los resultados de la última revisión se resumen en la siguiente tabla.

| Verificación | Resultado |
| --- | --- |
| Suite de frontend | 26 de 26 pruebas exitosas |
| Líneas e instrucciones | 97,43 por ciento |
| Funciones | 95,74 por ciento |
| Ramas | 88,93 por ciento |
| Build de producción | Exitoso |

La cobertura revisa el código de la interfaz y exige como mínimo un ochenta y cinco por ciento en líneas, instrucciones, funciones y ramas.

Los resultados detallados de la última revisión se conservan en la tabla anterior.

Durante esta revisión también se ajustó el cliente HTTP.

Antes un header personalizado podía reemplazar el tipo de contenido que se enviaba por defecto.

Ahora los dos se conservan, de manera que la petición sigue enviando JSON y también puede recibir headers adicionales cuando los necesita.

## 18. Build y entrega con Nginx

El archivo `frontend/Dockerfile` utiliza una primera etapa con Node 22 Alpine, instala pnpm mediante Corepack, instala las dependencias y ejecuta `pnpm run build`, después utiliza una segunda etapa con Nginx y copia la carpeta `dist` al directorio público del servidor.

El archivo `nginx.conf` utiliza `try_files` para que la aplicación conserve su entrada al recargar la página, también define la ruta `/api` y la reenvía al nombre interno `backend` en el puerto `8080`.

```text
Código React
    → pnpm run build
    → frontend/dist
    → imagen Nginx
    → navegador en el puerto 5173
```

El frontend se puede probar sin contenedores con `pnpm dev`, se puede validar con `pnpm run build` y se puede ejecutar junto al backend mediante el comando general del proyecto, `bash ./deploy/scripts/up-local.sh`.

## 19. Flujo completo de una operación

La persona selecciona Servicios desde la barra superior, el componente `Services` consulta el catálogo, la persona abre un servicio, `ServiceDetail` consulta el detalle y recibe las franjas libres, la persona escoge una franja, el componente consulta las mascotas, la persona selecciona una mascota y envía el formulario, `api.js` crea la petición HTTP, el backend valida la operación, PostgreSQL conserva el registro y la respuesta vuelve al frontend, finalmente la pantalla muestra la confirmación y retira la franja de la lista local.

Si la operación falla, el error vuelve por la misma cadena, `api.js` lo transforma en un mensaje, el componente lo muestra y, cuando se trata de disponibilidad, vuelve a consultar el backend para reflejar el estado real.

## 20. Matriz de pantallas y operaciones

| Pantalla | Componente | Consulta principal | Acción principal |
| --- | --- | --- | --- |
| Acceso | `AuthScreen` | Ninguna al cargar | Registrar o iniciar sesión |
| Inicio | `Home` | Ninguna directa | Ir a mascotas, servicios o solicitudes |
| Mis mascotas | `Pets` | `GET /pets` | Registrar o eliminar mascota |
| Servicios | `Services` | `GET /services` | Filtrar y abrir detalle |
| Detalle | `ServiceDetail` | `GET /services/{id}` y `GET /pets` | Elegir franja y solicitar |
| Solicitudes | `History` | `GET /service-requests/mine` | Consultar o cancelar |

Esta matriz permite relacionar una pantalla con la operación que realiza, facilita la revisión por parte de una persona no técnica y también sirve como guía cuando se necesita localizar un cambio en el código.

## 21. Ciclo de vida de una acción

Todas las operaciones importantes siguen un ciclo parecido, la persona inicia una acción, el componente bloquea temporalmente el control si existe riesgo de doble envío, se prepara un objeto con los datos del formulario, `api.js` envía la petición, el componente espera la respuesta, actualiza el estado local y muestra el resultado.

```text
Acción de la persona
    ↓
Validación del formulario
    ↓
Estado ocupado
    ↓
Petición mediante api.js
    ↓
Respuesta del backend
    ├── éxito, actualizar pantalla
    └── error, mostrar mensaje y sincronizar si aplica
```

El estado `busy` se utiliza en autenticación, registro de mascotas y creación de solicitudes, esto evita que un clic repetido genere dos operaciones mientras el servidor todavía procesa la primera.

## 22. Contratos utilizados por el frontend

| Acción visual | Método | Ruta | Datos enviados |
| --- | --- | --- | --- |
| Crear cuenta | `POST` | `/registry/owner` | `name`, `email`, `phone`, `password` |
| Iniciar sesión | `POST` | `/auth/login` | `email`, `password` |
| Cargar mascotas | `GET` | `/pets?ownerId={id}` | Identificador en query |
| Guardar mascota | `POST` | `/registry/pet` | `ownerId`, `name`, `typePet`, `age`, `description` |
| Eliminar mascota | `DELETE` | `/registry/pet` | `petId`, `ownerId` |
| Cargar servicios | `GET` | `/services` | Ninguno |
| Ver detalle | `GET` | `/services/{id}` | Identificador en la ruta |
| Crear solicitud | `POST` | `/service-requests` | `ownerId`, `petId`, `slotId` |
| Cargar historial | `GET` | `/service-requests/mine` | `ownerId` en query |
| Cancelar solicitud | `PATCH` | `/service-requests/{id}/cancel` | `ownerId` en query |

El frontend no inventa nombres alternativos para los campos, utiliza los nombres definidos por los DTO del backend, esta correspondencia reduce errores de integración y permite revisar una operación desde la pantalla hasta la clase que la recibe.

## 23. Validación en dos niveles

El navegador valida requisitos inmediatos como campos obligatorios, correos, tamaños, números y contraseñas, esta primera validación mejora la experiencia porque la persona recibe una respuesta sin esperar una petición.

El backend vuelve a validar todos los datos, comprueba relaciones y aplica reglas de negocio, esta segunda validación es la que tiene autoridad, porque los datos del navegador pueden modificarse y porque otras personas pueden realizar operaciones al mismo tiempo.

```text
Validación HTML y React
    → ayuda inmediata a la persona

Validación Spring y dominio
    → protección real de los datos
```

Por esta razón el frontend no debe considerarse responsable de confirmar una reserva, solo debe presentar la disponibilidad recibida y enviar la selección al backend.

## 24. Manejo de errores por escenario

Cuando falla la conexión, `api.js` informa que el backend no está disponible y orienta a verificar los contenedores, cuando el backend devuelve un error de validación, el componente muestra el detalle que devuelve la API, cuando se intenta duplicar un registro, se muestra el conflicto sin cerrar la pantalla, cuando una franja deja de estar libre, se actualiza la disponibilidad antes de permitir otro intento.

| Escenario | Respuesta visual |
| --- | --- |
| Backend apagado | Aviso de conexión no disponible |
| Cuenta duplicada | Mensaje de conflicto en autenticación |
| Mascota duplicada | Error junto al formulario de mascotas |
| Franja ocupada | Mensaje `409` y actualización de franjas |
| Historial vacío | Mensaje orientador con acceso a servicios |
| Sesión demo | Aviso para iniciar sesión antes de solicitar |
| Solicitud cancelada | Confirmación y estado `Cancelada` |

Los avisos utilizan clases de estado y `role="alert"`, el objetivo es que el mensaje sea visible, comprensible y detectable por lectores de pantalla.

## 25. Modo real y modo demo

El modo real utiliza un propietario con identificador proveniente del backend, las consultas y modificaciones se envían a la API y los datos quedan persistidos en PostgreSQL.

El modo demo utiliza un propietario temporal sin identificador de backend, las mascotas se manejan en memoria durante la sesión actual, los servicios y las franjas siguen dependiendo de la API para mostrar información real, la selección de una franja es solo visual y la creación o cancelación de una solicitud exige autenticación para no generar una operación que no tenga propietario persistido.

| Capacidad | Cuenta real | Modo demo |
| --- | --- | --- |
| Ver interfaz | Sí | Sí |
| Consultar servicios | Sí | Sí, requiere backend disponible |
| Registrar mascota | Backend | Memoria de la sesión |
| Eliminar mascota | Backend | Memoria de la sesión |
| Consultar franjas | API y backend | Sí, requiere backend disponible |
| Seleccionar franja | Sí | Solo visual |
| Crear solicitud | Backend | No, solicita autenticación |
| Consultar historial | Backend | No, solicita autenticación |
| Cancelar solicitud | Backend | No, solicita autenticación |

Esta separación permite realizar una demostración visual sin confundir datos temporales con información real de la aplicación.

## 26. Cómo extender el frontend

Para agregar una nueva pantalla se debe crear un componente con una responsabilidad clara, definir el estado mínimo necesario, conectar la navegación desde `Dashboard`, centralizar las peticiones en `api.js`, documentar el endpoint utilizado y agregar estados de carga, vacío, error y éxito.

Para agregar una nueva acción se debe identificar primero el contrato del backend, utilizar los mismos nombres de campos que el DTO, controlar el estado ocupado, tratar los códigos de respuesta y actualizar el estado local solamente después de una respuesta exitosa.

Para agregar un nuevo componente visual se deben reutilizar las variables de `styles.css`, conservar el foco visible, asociar etiquetas con controles y revisar el comportamiento en pantallas pequeñas.

No se debe colocar una consulta SQL, una regla de disponibilidad, una contraseña ni una decisión de autorización dentro de `App.jsx`, el frontend coordina la experiencia y el backend conserva la autoridad sobre los datos.

## 27. Verificación manual de la interfaz

La revisión mínima debe iniciar con una cuenta nueva, continuar con el registro de una mascota, abrir Servicios, consultar el detalle, seleccionar una franja disponible, seleccionar la mascota, crear la solicitud, abrir Solicitudes, cancelar la solicitud y volver al detalle para comprobar que la franja se refleja como disponible.

También se debe comprobar un conflicto, para ello se intenta solicitar una franja que ya fue tomada, la interfaz debe mostrar el error, consultar nuevamente la disponibilidad y retirar la selección si el backend confirma que ya no está libre.

La verificación responsive debe revisar autenticación en pantalla pequeña, navegación del encabezado, tarjetas, formularios, botones de franjas, mensajes de error y lectura de las etiquetas sin depender del ancho de la pantalla.

## 28. Mantenimiento del documento

Este capítulo debe actualizarse cuando se agregue un componente, se cambie una pantalla, se modifique una ruta, se incorpore una dependencia, se cambie una variable de estilo o se altere el flujo de selección de franjas.

La información debe conservar la relación entre pantalla, estado, petición, respuesta y evidencia, de esta manera otra persona puede leer la documentación, localizar el archivo correspondiente y comprender qué debe cambiar sin estudiar todo el proyecto desde cero.

## 29. Alcance actual y evolución

El frontend implementa el recorrido principal del propietario, mientras el backend contiene capacidades adicionales para proveedores, publicación de servicios, creación de franjas y respuesta de solicitudes, esas capacidades forman parte de la base del dominio y pueden incorporarse a nuevas pantallas sin modificar la integración actual.

La sesión actual se conserva en `localStorage`, el MVP utiliza identificadores de propietario en las solicitudes y la arquitectura mantiene separado el punto de integración donde una versión posterior puede incorporar JWT y roles autenticados.

La arquitectura permite agregar nuevas pantallas sin mezclar la lógica con PostgreSQL, los nuevos componentes deben utilizar el cliente `api.js`, consumir contratos documentados y delegar las reglas de negocio al backend.

## 30. Evidencias y archivos relacionados

| Tema | Archivo o carpeta |
| --- | --- |
| Código principal | `frontend/src/App.jsx` |
| Peticiones HTTP | `frontend/src/api.js` |
| Entrada React | `frontend/src/main.jsx` |
| Estilos generales | `frontend/styles.css` |
| Disponibilidad | `frontend/availability.css` |
| Configuración Vite | `frontend/vite.config.js` |
| Dependencias | `frontend/package.json` |
| Imagen de marca | `frontend/public/img/petCareLogo.png` |
| Imagen y servidor | `frontend/Dockerfile`, `frontend/nginx.conf` |
| Prueba del build | `docs/06-evidencias/VERIFICACION-LOCAL.md` |
| API relacionada | `04-API-INTEGRACION.md` |
| Backend relacionado | `02-BACKEND.md` |

Este capítulo debe actualizarse cuando se agregue una pantalla, cambie una ruta de API, se incorpore una dependencia, se modifique el diseño visual o se cambie el flujo de disponibilidad.
