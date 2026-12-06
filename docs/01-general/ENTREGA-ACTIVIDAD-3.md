# Actividad 3, Sitio Web, PetCare

## 1. Presentación del producto

PetCare organiza en un solo recorrido la consulta y la solicitud de servicios para mascotas.

La persona crea una cuenta, registra una mascota, consulta el catálogo, revisa el detalle de un servicio, selecciona una franja disponible, confirma la solicitud y administra su historial.

El producto se encuentra implementado con React y Vite en el frontend, Spring Boot en el backend y PostgreSQL para la persistencia.

## 2. Funcionalidad principal del MVP

| Funcionalidad | Resultado comprobable |
| --- | --- |
| Registro e inicio de sesión | La cuenta se valida y la sesión de trabajo permite continuar al panel principal |
| Gestión de mascotas | La mascota se registra, se lista y puede eliminarse cuando la regla del negocio lo permite |
| Catálogo y detalle | Los servicios muestran información, precio, condiciones y franjas |
| Solicitud | Una franja libre se asigna a una mascota y la solicitud queda en estado `PENDIENTE` |
| Historial | La persona consulta sus solicitudes y sus estados |
| Cancelación | Una solicitud pendiente cambia a `CANCELADA` y la franja vuelve a estar disponible |
| Protección de disponibilidad | Una franja ocupada o una solicitud duplicada se rechaza con una respuesta de conflicto |

## 3. Relación entre diseño e implementación

El User Flow y el Customer Journey Map se actualizaron para representar el mismo recorrido que implementa la interfaz.

El User Flow parte del acceso, continúa con la mascota, los servicios y las franjas, y termina en la consulta o cancelación de la solicitud.

El Customer Journey Map relaciona la necesidad de la persona con cada punto de contacto, el riesgo esperado y la decisión de diseño que lo resuelve.

| Elemento | Ubicación | Relación con el MVP |
| --- | --- | --- |
| User Flow | [`user-flow-petcare.svg`](../03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg) | Representa el recorrido operativo completo |
| Customer Journey Map | [`user-map-petcare.svg`](../03-diseno/analisis-y-diseno/assets/user-map-petcare.svg) | Relaciona necesidades, riesgos y respuestas de diseño |
| Prototipo navegable | [Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1) | Conserva la estructura visual y la navegación principal |
| Implementación | [`frontend`](../../frontend) y [`backend`](../../backend) | Convierte el recorrido en una operación persistida |

**Tabla 1.** Relación entre artefactos y funcionalidad. Nota. Elaboración propia, 2026.

## 4. Iteraciones de desarrollo

| Iteración | Trabajo realizado | Resultado |
| --- | --- | --- |
| Investigación | Problema, usuarios, POV y alcance | Necesidad y MVP delimitados |
| Diseño | User Flow, Customer Journey Map, wireframes y prototipo | Recorrido visual definido |
| Frontend | React, Vite, navegación, estados, demo y consumo HTTP | Interfaz funcional y adaptable |
| Backend | Casos de uso, API, reglas de disponibilidad y persistencia | Flujo de negocio verificable |
| Validación | Pruebas separadas por área, integración y revisión funcional | Evidencias reproducibles y despliegue comprobado |

**Tabla 2.** Iteraciones de PetCare. Nota. Elaboración propia, 2026.

## 5. Resultados de las pruebas del frontend

### 5.1 Frontend

| Verificación | Resultado |
| --- | --- |
| Pruebas automatizadas | 26 de 26 exitosas |
| Líneas e instrucciones | 97,43 por ciento |
| Funciones | 95,74 por ciento |
| Ramas | 88,93 por ciento |
| Compilación de producción | Exitosa |

La batería de frontend cubre inicio de sesión, registro, modo demo, sesión guardada, navegación, mascotas, servicios, disponibilidad, solicitudes, cancelación y errores de conexión.

### 5.2 Integración del frontend con el servicio

| Verificación del frontend | Resultado |
| --- | --- |
| Consulta del catálogo | La interfaz carga los servicios desde la API |
| Consulta del detalle | La interfaz muestra condiciones, precio y franjas |
| Creación de solicitud | La interfaz envía la selección y muestra el resultado |
| Cancelación | La interfaz actualiza el estado y comunica la disponibilidad |
| Integración desplegada | El frontend respondió por el puerto 5173 y consumió la API disponible en Devpersonal |

Las pruebas propias del backend se mantienen separadas y no hacen parte de la calificación de frontend, el registro técnico está en [`VERIFICACION-BACKEND.md`](../06-evidencias/VERIFICACION-BACKEND.md).

### 5.3 Recorrido funcional

| Caso | Comprobación |
| --- | --- |
| Cuenta | Registro e inicio de sesión |
| Mascota | Registro y consulta desde Mis mascotas |
| Servicio | Consulta del catálogo y del detalle |
| Franja | Selección de una franja disponible |
| Solicitud | Creación y estado pendiente |
| Historial | Consulta de la solicitud |
| Cancelación | Cambio a cancelada y liberación de la franja |

**Tabla 3.** Recorrido funcional del frontend. Nota. Elaboración propia, 2026.

## 6. Usabilidad y accesibilidad

La validación funcional utiliza el mismo recorrido que se presenta en el video y en la guía de funcionamiento.

La interfaz presenta etiquetas visibles, foco reconocible, mensajes de error y éxito, estados textuales, controles separados y adaptación a pantallas pequeñas.

El modo demo permite revisar el catálogo, el detalle y la selección visual de una franja sin crear operaciones reales.

La creación y cancelación de solicitudes se comprueba con una cuenta real, porque esas operaciones requieren propietario persistido y disponibilidad controlada por el backend.

El instrumento de observación, las tareas y las decisiones de diseño se encuentran en [`ENTREGA-CONSOLIDADA.md`](ENTREGA-CONSOLIDADA.md) y la ejecución reproducible se encuentra en [`VERIFICACION-LOCAL.md`](../06-evidencias/VERIFICACION-LOCAL.md).

## 7. Despliegue y evidencia

El frontend se ejecuta como una aplicación React compilada con Vite y publicada mediante Nginx.

El servicio backend y PostgreSQL se utilizan como soporte de integración, no como parte de las pruebas propias de esta clase.

La versión desplegada conserva la separación entre frontend, backend y base de datos.

La integración se comprobó en Devpersonal con PostgreSQL saludable, frontend disponible por el puerto 5173 y backend disponible por el puerto 8081.

El video de validación muestra el recorrido principal y se encuentra en [YouTube](https://youtu.be/F8AVAQMUhD0).

El código fuente y la documentación se encuentran en el [repositorio de PetCare](https://github.com/erodr144/PETCARE-TIENDA-DE-MASCOTAS).

## 8. Referencias

Agile Manifesto. (2001). *Manifiesto por el desarrollo ágil de software*. https://agilemanifesto.org/iso/es/manifesto.html

GitHub Docs. (s. f.). *Acerca de Projects*. https://docs.github.com/es/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects

ISO 25000. (s. f.). *ISO/IEC 25010, modelo de calidad del producto software*. https://iso25000.com/index.php/normas-iso-25000/iso-25010

PostgreSQL Global Development Group. (s. f.). *PostgreSQL documentation*. https://www.postgresql.org/docs/

React. (s. f.). *React documentation*. https://react.dev/

Spring. (s. f.). *Spring Boot reference documentation*. https://docs.spring.io/spring-boot/reference/

Vite. (s. f.). *Vite guide*. https://vite.dev/guide/
