# Documento consolidado del proyecto PetCare

Este documento reúne el contenido que sirve como base para diferentes informes académicos relacionados con PetCare.

La portada, la tabla de contenido y los datos específicos de cada actividad se pueden agregar en el documento final según la asignatura correspondiente.

El contenido se mantiene alineado con la implementación, el prototipo, las pruebas automatizadas y los instrumentos de verificación incluidos en el repositorio.

## Introducción

PetCare es una aplicación web para organizar el cuidado de mascotas en un solo lugar.

El problema identificado es la dispersión de información entre chats, llamadas, publicaciones y registros manuales.

Esa dispersión dificulta comparar servicios, conocer la disponibilidad y conservar la confirmación de una solicitud.

La solución propone un recorrido corto para el propietario: crear una cuenta, registrar una mascota, consultar servicios, escoger una franja disponible y revisar o cancelar la solicitud.

El MVP se implementa con React, un backend Java con Spring Boot y una base de datos PostgreSQL.

La organización del backend aplica Clean Architecture para separar las reglas del negocio de la interfaz y de la persistencia.

---

# Análisis del proyecto y definición del MVP

## 1. Definición del proyecto

### 1.1 Descripción general

La línea seleccionada es el desarrollo de una solución web para consultar y solicitar servicios de cuidado para mascotas.

El sistema integra propietarios, mascotas, servicios, franjas horarias y solicitudes en un mismo recorrido.

### 1.2 Justificación del proyecto

La propuesta responde a una necesidad concreta de organización.

Una persona puede tener la información del servicio en un lugar, la disponibilidad en otro y la confirmación en una conversación distinta.

PetCare concentra esos pasos y deja un historial consultable.

El alcance es adecuado para un MVP porque permite validar primero las funciones esenciales: acceso, registro de mascota, consulta de servicios, reserva de franja y cancelación.

Los pagos, las notificaciones externas y las funciones administrativas completas quedan para una etapa posterior.

### 1.3 Alcance de la documentación

El contenido está organizado para poder utilizarse como soporte de diferentes actividades académicas, la autoría, las evidencias y los apartados solicitados deben completarse de acuerdo con el formato de cada asignatura, siempre deben coincidir con lo que pueda demostrarse en el repositorio, el prototipo y las pruebas.

## 2. Ciclo de Vida del Desarrollo de Software

Se aplica un ciclo incremental.

El proyecto avanza desde la comprensión del problema hacia el diseño, la implementación, la validación y la documentación.

Cada etapa deja un resultado revisable.

| Etapa | Resultado en PetCare |
| --- | --- |
| Análisis | Problema, POV, usuarios y alcance del MVP |
| Diseño | User flow, mapa de usuario, UI Kit, wireframes y prototipo |
| Implementación | Frontend React, API Spring Boot y persistencia PostgreSQL |
| Validación | Pruebas automáticas, pruebas funcionales y revisión de usabilidad |
| Entrega | Documentación, evidencias, scripts de ejecución y anexos |

## 3. Metodología ágil de desarrollo

Se utiliza una organización incremental con objetivos verificables.

Cada iteración entrega una parte funcional y permite revisar el resultado antes de continuar.

| Iteración | Objetivo | Resultado |
| --- | --- | --- |
| 1 | Comprender el problema y definir el MVP | Problema, POV y requisitos iniciales |
| 2 | Diseñar el recorrido | User flow, mapa de usuario y wireframes |
| 3 | Implementar acceso y mascotas | Registro, login y gestión de mascotas |
| 4 | Implementar servicios y solicitudes | Catálogo, franjas, historial y cancelación |
| 5 | Validar y documentar | Pruebas, ajustes visuales y documentación |

El tablero de GitHub Projects debe anexarse cuando se disponga del enlace verificable.

La documentación no presenta el tablero como evidencia si no está disponible.

## 4. Design Thinking e investigación con usuarios

### 4.1 Proceso de investigación

La investigación se enfocó en el recorrido de una persona que necesita encontrar un servicio para su mascota.

Se identificaron tres dificultades principales:

1. información repartida entre varios canales;
2. poca claridad sobre horarios y disponibilidad;
3. dificultad para conservar el historial de una solicitud.

### 4.2 Herramientas de Design Thinking

#### 4.2.1 Empatizar

El usuario necesita confianza para decidir.

Por eso la solución prioriza información visible, precios, detalles del servicio, franjas disponibles y confirmaciones claras.

El usuario principal es el propietario de una mascota.

#### 4.2.2 Definir

**POV:** los propietarios de mascotas necesitan una forma sencilla de comparar servicios y coordinar una solicitud porque la información dispersa provoca dudas sobre horarios, precios y confirmaciones.

**Pregunta de oportunidad:** ¿Cómo podríamos ayudar a una persona a encontrar y solicitar un servicio para su mascota sin depender de conversaciones o registros separados?

#### 4.2.3 Idear

Se consideraron una agenda de contactos, un catálogo informativo y una plataforma de solicitudes.

Se priorizó el catálogo con franjas porque permite comparar opciones, validar disponibilidad y conservar un historial sin ampliar el alcance del MVP.

### 4.3 Insights y hallazgos

- La disponibilidad debe estar asociada al servicio y no mostrarse como información
aislada.
- La mascota debe seleccionarse dentro del mismo flujo de solicitud.
- Una solicitud cancelada debe conservarse en el historial.
- Los conflictos de reserva deben explicarse en lenguaje comprensible.
- El acceso al sistema debe ofrecer una ruta de demostración para revisar la interfaz.

## 5. Experiencia del usuario

### 5.1 Customer Journey Map

| Etapa | Necesidad | Punto de contacto | Riesgo | Respuesta de diseño |
| --- | --- | --- | --- | --- |
| Identificar | Saber qué cuidado necesita | Inicio | No saber por dónde comenzar | Mensaje inicial y acciones visibles |
| Buscar | Encontrar opciones | Servicios | Catálogo confuso | Tarjetas, categorías y búsqueda |
| Comparar | Revisar detalle y precio | Detalle del servicio | No entender la oferta | Descripción, precio y condiciones |
| Solicitar | Escoger fecha y hora | Franjas | Elegir una franja ocupada | Franjas libres y estados claros |
| Confirmar | Saber si la solicitud quedó guardada | Solicitudes | Perder la confirmación | Historial y estado pendiente |
| Gestionar | Cancelar si cambia la necesidad | Historial | No liberar la franja | Cancelación y actualización de disponibilidad |

El mapa visual está en `docs/03-diseno/analisis-y-diseno/assets/user-map-petcare.svg` y su versión PNG se conserva para anexarla al informe.

### 5.2 User Flow

```text
Crear cuenta o iniciar sesión
          ↓
Mis mascotas → Registrar mascota
          ↓
Servicios → Detalle y franjas
          ↓
Seleccionar mascota → Solicitar
          ↓
Solicitudes → Consultar o cancelar
```

El flujo visual está en `docs/03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg`.

## 6. Planificación del proyecto

### 6.1 Stakeholders

| Stakeholder | Interés | Relación con el MVP |
| --- | --- | --- |
| Propietario | Registrar mascotas y solicitar servicios | Usuario principal |
| Prestador de servicio | Publicar y atender servicios | Considerado en el dominio, fuera de la interfaz principal del MVP |
| Docente o evaluador | Revisar el proceso y las evidencias | Usuario de validación académica |
| Equipo de desarrollo | Mantener y ampliar la solución | Responsable técnico |

### 6.2 Alcance y MVP

El MVP incluye registro, login, mascotas, catálogo, detalle, franjas, solicitudes, historial y cancelación.

No incluye pagos, mensajería, calificaciones, notificaciones externas ni administración completa de proveedores.

### 6.3 Planificación del primer sprint

El primer sprint se enfocó en dejar el recorrido principal navegable y verificable.

| Tarea | Criterio de terminado |
| --- | --- |
| Crear cuenta y login | El formulario valida datos y comunica el resultado |
| Registrar mascota | La mascota queda asociada al propietario y aparece en el listado |
| Consultar servicios | Se muestran tarjetas, búsqueda y detalle |
| Consultar franjas | Las franjas libres se pueden seleccionar |
| Crear solicitud | Se registra como pendiente y se evita el duplicado |
| Revisar historial | La solicitud aparece y puede cancelarse si está pendiente |

## 7. Especificación de Requisitos de Software

### 7.1 Requisitos funcionales

| Código | Requisito |
| --- | --- |
| RF-01 | Registrar un propietario con sus datos básicos |
| RF-02 | Iniciar sesión con correo y contraseña |
| RF-03 | Registrar una mascota asociada a un propietario |
| RF-04 | Consultar y eliminar mascotas cuando la regla del negocio lo permita |
| RF-05 | Consultar el catálogo de servicios |
| RF-06 | Consultar detalle, precio, condiciones y franjas de un servicio |
| RF-07 | Solicitar una franja libre para una mascota |
| RF-08 | Bloquear reservas duplicadas o franjas ocupadas |
| RF-09 | Consultar el historial de solicitudes |
| RF-10 | Cancelar una solicitud pendiente y liberar la franja |

### 7.2 Requisitos no funcionales

| Código | Atributo ISO/IEC 25010 | Criterio verificable |
| --- | --- | --- |
| RNF-01 | Usabilidad | El flujo principal debe poder entenderse sin instrucciones externas |
| RNF-02 | Accesibilidad | Los campos tienen etiquetas, foco visible y controles con nombre comprensible |
| RNF-03 | Compatibilidad | La interfaz debe adaptarse a escritorio, tableta y móvil |
| RNF-04 | Seguridad | Las operaciones verifican la relación entre propietario y recurso |
| RNF-05 | Confidencialidad | No se publican secretos ni contraseñas en texto plano |
| RNF-06 | Fiabilidad | Una franja no puede quedar asignada a dos solicitudes activas |
| RNF-07 | Mantenibilidad | El backend separa dominio, aplicación, adaptadores y persistencia |
| RNF-08 | Desempeño | Las mediciones de catálogo y registro deben quedar por debajo del objetivo definido |
| RNF-09 | Portabilidad | El entorno se inicia desde un clon limpio con Podman Compose |

### 7.3 Historias de usuario del MVP

Las historias se organizaron por valor para el propietario y se relacionaron con los requisitos funcionales, las pantallas, los endpoints y las pruebas automatizadas.

La especificación completa, con precondiciones, escenarios principales, excepciones y criterios en formato Dado / Cuando / Entonces, está separada entre [`docs/02-requisitos/HISTORIAS-DE-USUARIO.md`](../02-requisitos/HISTORIAS-DE-USUARIO.md) y [`docs/02-requisitos/CRITERIOS-DE-ACEPTACION.md`](../02-requisitos/CRITERIOS-DE-ACEPTACION.md).

| Código | Historia | Requisitos | Prioridad | Resultado verificable |
| --- | --- | --- | --- | --- |
| HU-01 | Crear cuenta de propietario | RF-01 | Alta | Cuenta creada y respuesta `201` |
| HU-02 | Iniciar sesión | RF-02 | Alta | Acceso autorizado con credenciales válidas |
| HU-03 | Gestionar mascotas | RF-03, RF-04 | Alta | Mascota asociada, consultable y eliminable cuando corresponde |
| HU-04 | Consultar servicios y franjas | RF-05, RF-06 | Alta | Catálogo, detalle y disponibilidad visible |
| HU-05 | Solicitar una franja | RF-07, RF-08 | Alta | Solicitud `PENDIENTE` sin duplicar reservas |
| HU-06 | Consultar solicitudes e historial | RF-09 | Media | Estado, fecha, mascota e historial disponibles |
| HU-07 | Cancelar una solicitud pendiente | RF-10 | Alta | Estado `CANCELADA` y franja liberada |

### 7.3.1 Criterios de aceptación

Los criterios no se reducen a una frase de resultado.

Para evitar ambigüedad, cada historia se valida con condiciones de entrada, acción, respuesta esperada y escenarios de error.

Entre las reglas críticas se encuentran:

- datos incompletos o inválidos: respuesta `400` y ningún registro parcial;
- propietario o recurso inexistente: respuesta `404`;
- recurso perteneciente a otra cuenta: respuesta `403`;
- franja ocupada, solicitud duplicada o estado incompatible: respuesta `409`;
- cancelación válida: estado `CANCELADA`, historial actualizado y franja nuevamente
disponible;
- errores transaccionales: la solicitud y la ocupación de la franja se mantienen
consistentes.

La matriz completa de criterios, evidencias y trazabilidad se encuentra en [`docs/02-requisitos/CRITERIOS-DE-ACEPTACION.md`](../02-requisitos/CRITERIOS-DE-ACEPTACION.md), relacionada con las historias de [`docs/02-requisitos/HISTORIAS-DE-USUARIO.md`](../02-requisitos/HISTORIAS-DE-USUARIO.md).

### 7.4 Diagrama de flujo de la solución web

El flujo de negocio se representa en `docs/03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg`.

La relación entre componentes y contenedores está en `docs/04-arquitectura/`.

---

# Diseño, implementación y validación

## 8. Diseño de experiencia de usuario e interfaz visual

### 8.1 Lineamientos de diseño visual

PetCare utiliza una identidad sobria y cercana.

Se priorizan superficies claras, tipografía legible, acciones visibles y mensajes directos.

El diseño busca que una persona pueda completar el recorrido sin depender de una explicación oral.

#### 8.1.1 Identidad visual

- **Nombre:** PetCare.
- **Tono:** claro, confiable, amable y directo.
- **Público:** propietarios de mascotas que necesitan encontrar y solicitar servicios.
- **Idea visual:** cuidado, confianza y organización.
- **Logo:** se utiliza en el acceso y en la barra principal.

#### 8.1.2 UI Kit implementado

Los valores se tomaron de `frontend/styles.css`.

| Elemento | Valor implementado | Uso |
| --- | --- | --- |
| Tipografía | Plus Jakarta Sans, base 16 px, interlineado 1.5 | Texto general |
| Fondo | `#f8faf4` | Superficie general |
| Primario | `#134e4a` | Navegación, marca y acciones principales |
| Primario oscuro | `#003633` | Hover del botón principal |
| Acento | `#e07a5f` | Elementos de apoyo |
| Superficie | `#ffffff` | Tarjetas y paneles |
| Texto secundario | `#66716f` | Ayudas y descripciones |
| Borde | `#cbd5d1` | Campos y separadores |
| Error | `#ba1a1a` sobre `#ffdad6` | Mensajes de error |
| Éxito | `#1b5e43` sobre `#d9f1e5` | Confirmaciones |
| Campos | Radio de 14 px y foco visible | Formularios |
| Tarjetas | Radio de 20 px y sombra ligera | Servicios, mascotas y solicitudes |
| Estados | Etiquetas tipo píldora | Pendiente, aceptada, rechazada y cancelada |

#### 8.1.3 Componentes principales

- barra superior con marca y navegación;
- pestañas de inicio de sesión y creación de cuenta;
- formularios con etiquetas visibles y validación nativa;
- tarjetas para servicios, mascotas y solicitudes;
- franjas seleccionables y franjas ocupadas deshabilitadas;
- mensajes de error, éxito y conexión;
- botones primarios y secundarios con acciones diferenciadas.

### 8.2 Diseño estructural y wireframes

El wireframe de login está disponible en [`docs/03-diseno/wireframes/login-wireframe.svg`](../03-diseno/wireframes/login-wireframe.svg).

El archivo editable con las pantallas y las conexiones está en [Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1).

Las pantallas principales son:

1. inicio de sesión;
2. registro de propietario;
3. panel principal;
4. mis mascotas;
5. catálogo y detalle de servicios;
6. selección de franja;
7. historial de solicitudes.

La distribución separa acceso y contenido, mantiene acciones principales visibles y conserva una navegación consistente en las pantallas internas.

### 8.3 Módulos principales

| Módulo | Función | Evidencia de implementación |
| --- | --- | --- |
| Login | Validar acceso y entrar al sistema | `frontend/src/App.jsx`, `AuthController` |
| Registro | Crear propietario | Formulario de registro y `/registry/owner` |
| Dashboard | Acceder a mascotas, servicios y solicitudes | Componente `Home` |
| Mascotas | Registrar, listar y eliminar según reglas | Componente `Pets` y `PetController` |
| Servicios | Buscar, consultar detalle y franjas | Componentes `Services`, `ServiceDetail` y `OfferingController` |
| Solicitudes | Crear, consultar y cancelar | Componentes `History`, `ServiceDetail` y `ServiceRequestController` |

### 8.4 Prototipo interactivo

El prototipo editable se consulta en el archivo de diseño de Figma, el prototipo navegable se utiliza para recorrer login, crear cuenta, inicio, mascotas, servicios, detalle y solicitudes, cada enlace cumple una función diferente y debe revisarse según el permiso disponible.

Enlaces del prototipo.

| Enlace | Uso |
| --- | --- |
| [Archivo editable en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1) | Revisar y editar pantallas, UI Kit y conexiones |
| [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1) | Revisar la navegación y las interacciones |

La correspondencia principal es:

| Requisito | Pantalla o interacción |
| --- | --- |
| RF-01 y RF-02 | Login y crear cuenta |
| RF-03 y RF-04 | Mis mascotas y formulario de registro |
| RF-05 y RF-06 | Servicios y detalle |
| RF-07 y RF-08 | Franjas, selección y mensajes de conflicto |
| RF-09 y RF-10 | Solicitudes, historial y cancelación |

### 8.5 Arquitectura de información y navegación

La navegación agrupa las funciones por intención del usuario:

```text
Acceso
 ├── Iniciar sesión
 └── Crear cuenta

Aplicación
 ├── Inicio
 ├── Mis mascotas
 ├── Servicios
 │    └── Detalle y franjas
 └── Solicitudes
```

El user flow y el mapa de usuario se encuentran en `docs/03-diseno/analisis-y-diseno/assets/`.

El recorrido coincide con el Customer Journey Map: identificar, buscar, comparar, solicitar, confirmar y gestionar.

### 8.6 Usabilidad y accesibilidad

| Criterio | Implementación documentada | Evidencia técnica |
| --- | --- | --- |
| Etiquetas visibles | Los formularios identifican sus campos con texto visible | Componentes de formulario en `frontend/src/App.jsx` |
| Foco de teclado | Los controles conservan un foco visible mediante CSS y controles nativos | `frontend/styles.css` |
| Texto alternativo | El logotipo utiliza texto alternativo y los controles tienen nombres comprensibles | `frontend/src/App.jsx` |
| Contraste | La paleta diferencia superficies, acciones, errores y confirmaciones | Variables de color en `frontend/styles.css` |
| Diseño responsive | La interfaz utiliza reglas para pantallas pequeñas y anchos reducidos | Media queries en `frontend/styles.css` |
| Mensajes comprensibles | Los estados y errores se muestran en español y explican la acción siguiente | Componentes de estado y mensajes de `App.jsx` |
| Separación de controles | Los botones, campos y tarjetas mantienen espacios y agrupaciones claras | Reglas de layout en `frontend/styles.css` |
| Lectura asistida | Se emplean HTML semántico, etiquetas y textos de estado, sin depender únicamente del color | Estructura de componentes y estilos |

La interfaz usa controles HTML convencionales, botones con texto y campos asociados a etiquetas.

La accesibilidad queda documentada desde la implementación mediante foco, etiquetas, mensajes textuales y estados que no dependen únicamente del color.

### 8.7 Pruebas de usabilidad y validación

#### 8.7.1 Perfil de participantes

El perfil recomendado es una persona propietaria de una mascota o que pueda asumir ese contexto, con manejo básico de un navegador.

El guion permite aplicar la misma secuencia a varias personas y comparar observaciones sin alterar el flujo del sistema.

#### 8.7.2 Guion de prueba

Cada participante debe completar sin ayuda:

1. crear una cuenta;
2. registrar una mascota;
3. solicitar una franja disponible;
4. consultar la solicitud;
5. cancelarla.

Se registra tiempo total, ayuda solicitada, dificultades, comentarios y tarea no completada.

El repositorio conserva el instrumento y no incorpora datos personales ni resultados atribuidos a participantes que no estén identificados en la evidencia.

#### 8.7.3 y 8.7.4 Instrumento de registro y oportunidades

La validación se registra con una matriz de observación que relaciona la tarea con el comportamiento y la decisión de diseño.

La matriz evita inventar tiempos o respuestas y conserva la trazabilidad entre la observación, el cambio aplicado y la versión del código revisada.

| Tarea | Aspecto observado | Registro que se obtiene | Decisión de diseño |
| --- | --- | --- | --- |
| Crear cuenta | Comprensión de campos y mensajes | Errores, dudas y resultado del registro | Ajustar etiquetas y mensajes |
| Registrar mascota | Facilidad para ubicar el formulario | Ruta utilizada y datos solicitados | Mantener el acceso desde Mis mascotas |
| Solicitar franja | Diferenciación entre disponibilidad y ocupación | Franja escogida y respuesta del sistema | Conservar estados visuales y bloqueo |
| Consultar solicitud | Comprensión del estado y los datos | Lectura del historial | Agrupar información en tarjetas |
| Cancelar solicitud | Comprensión de la acción y su consecuencia | Confirmación y estado posterior | Mostrar confirmación y liberación |

#### 8.7.5 Ajustes e iteraciones

Los ajustes que sí se pueden relacionar con la versión funcional son:

- migración del frontend a React con Vite;
- mensajes de error y éxito visibles;
- estados de solicitudes con etiquetas diferenciadas;
- franjas ocupadas deshabilitadas;
- formulario de mascota integrado al flujo;
- navegación por Inicio, Mis mascotas, Servicios y Solicitudes.

Las observaciones de una sesión pueden anexarse a esta matriz junto con sus capturas, sin cambiar la descripción funcional de la aplicación ni presentar como resultado una medición que no corresponda a la sesión realizada.

### 8.8 Maquetación inicial del sistema web

La maquetación actual usa React 19, Vite y CSS.

El frontend se compila dentro de una imagen Node y se sirve con Nginx.

El backend se ejecuta con Spring Boot y se conecta a PostgreSQL mediante variables de entorno.

El arranque local se realiza con:

```bash
bash ./deploy/scripts/up-local.sh
```

La implementación no se presenta como una imagen estática: el flujo consulta la API, guarda información y actualiza las franjas y solicitudes.

---

## 9. Conclusiones hasta la fase actual

### 9.1 Conclusiones del análisis y del MVP

El análisis permitió delimitar un problema concreto y convertirlo en un MVP verificable.

La definición de requisitos y la separación por capas ayudan a evitar que la solución crezca sin control.

El alcance prioriza el valor central para el propietario y deja las funciones secundarias para etapas posteriores.

### 9.2 Conclusiones del diseño y validación

El prototipo y la maquetación funcional mantienen el mismo recorrido: acceso, mascota, servicio, franja y solicitud.

La implementación permite demostrar la conexión entre interfaz, API y base de datos.

La guía de verificación define el recorrido funcional, las pruebas automatizadas, la matriz de observación y la forma de anexar capturas de la ejecución que se presente.

## 10. Referencias

Agile Manifesto. (2001). *Manifiesto por el desarrollo ágil de software*. https://agilemanifesto.org/iso/es/manifesto.html

Figma. (s. f.). *Figma design*. https://help.figma.com/

GitHub. (s. f.). *Acerca de Projects*.

GitHub Docs. https://docs.github.com/es/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects

ISO 25000. (s. f.). *ISO/IEC 25010: Modelo de calidad del producto software*. https://iso25000.com/index.php/normas-iso-25000/iso-25010

PostgreSQL Global Development Group. (s. f.). *PostgreSQL documentation*. https://www.postgresql.org/docs/

React. (s. f.). *React documentation*. https://react.dev/

Spring. (s. f.). *Spring Boot reference documentation*. https://docs.spring.io/spring-boot/reference/

Vite. (s. f.). *Vite guide*. https://vite.dev/guide/

Las referencias deben citarse dentro del informe cuando se utilicen sus conceptos.

La lista final debe conservar el formato APA 7 y la fecha de consulta cuando la institución la solicite.

## 11. Anexos

### 11.1 Enlaces

- [Repositorio de PetCare](https://github.com/erodr144/PETCARE-TIENDA-DE-MASCOTAS)
- [Prototipo editable en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1)
- [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1)
- [Índice de documentación y evidencias](../README.md)

### 11.2 Diseño

- [Wireframe de login](../03-diseno/wireframes/login-wireframe.svg)
- [User flow](../03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg)
- [Mapa de usuario](../03-diseno/analisis-y-diseno/assets/user-map-petcare.svg)
- [Diagramas de arquitectura](../04-arquitectura/README.md)

### 11.3 Pruebas de usabilidad

- [Registro de verificación](../06-evidencias/VERIFICACION-LOCAL.md)
- [Convención para nuevas evidencias](../06-evidencias/README.md)

### 11.4 Maquetación

- [Guía de funcionamiento](GUIA-FUNCIONAMIENTO.md)
- [Documentación funcional](DOCUMENTACION-FUNCIONAL.md)
- [Documentación técnica general](../05-tecnica/00-GENERAL.md)
- [Frontend](../05-tecnica/01-FRONTEND.md)
- [Backend](../05-tecnica/02-BACKEND.md)

### 11.5 Ejecución

```bash
bash ./deploy/scripts/up-local.sh
```

La URL local es `http://localhost:5173`.
