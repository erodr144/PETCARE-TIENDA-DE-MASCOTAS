# Análisis y diseño de PetCare

## Problema y oportunidad

Cuando una persona necesita cuidar a su mascota suele buscar información en varios
lugares y confirmar fechas por mensajes separados. Esto dificulta comparar opciones,
saber qué horario está disponible y conservar una confirmación.

PetCare reúne ese recorrido en una sola experiencia: el propietario registra sus
mascotas, consulta servicios, elige una franja y conserva el historial de sus
solicitudes.

### POV

Los propietarios de mascotas necesitan una forma sencilla de comparar servicios y
coordinar una solicitud porque la información dispersa provoca dudas sobre horarios,
precios y confirmaciones.

### Pregunta de oportunidad

¿Cómo podríamos ayudar a una persona a encontrar y solicitar un servicio para su
mascota sin depender de conversaciones o registros separados?

## User Map

| Etapa | Propietario | Sistema |
|---|---|---|
| Identifica la necesidad | Define qué cuidado necesita su mascota. | Presenta categorías y servicios. |
| Compara opciones | Revisa descripción, precio y disponibilidad. | Muestra tarjetas y detalle. |
| Solicita | Selecciona mascota, fecha y hora. | Valida la solicitud y la franja. |
| Gestiona | Consulta o cancela una solicitud pendiente. | Conserva el historial y actualiza la disponibilidad. |

## User Flow principal

1. La persona entra a PetCare.
2. Crea una cuenta o inicia sesión.
3. Registra una mascota.
4. Abre **Servicios** y revisa el detalle.
5. Selecciona una franja libre.
6. Elige la mascota y confirma la solicitud.
7. Consulta **Solicitudes** y, si lo necesita, cancela una solicitud pendiente.

El flujo completo está disponible en [user-flow-petcare.svg](assets/user-flow-petcare.svg).

## Requisitos funcionales del MVP

| Código | Requisito |
|---|---|
| RF-01 | Registrar un propietario. |
| RF-02 | Iniciar y cerrar sesión. |
| RF-03 | Registrar, listar y eliminar lógicamente una mascota. |
| RF-04 | Consultar el catálogo de servicios. |
| RF-05 | Consultar el detalle de un servicio y sus franjas. |
| RF-06 | Crear una solicitud para una mascota y una franja libre. |
| RF-07 | Evitar solicitudes duplicadas o franjas ocupadas. |
| RF-08 | Consultar el historial del propietario. |
| RF-09 | Cancelar una solicitud pendiente y liberar la franja. |

## Requisitos no funcionales

| Código | Atributo ISO/IEC 25010 | Criterio verificable | Evidencia |
|---|---|---|---|
| RNF-01 | Usabilidad | El flujo principal debe ser comprensible sin instrucciones externas. | Prueba de usabilidad y ayudas solicitadas. |
| RNF-02 | Accesibilidad | Las pantallas deben usar etiquetas visibles, contraste suficiente y foco reconocible. | Lista de comprobación y capturas. |
| RNF-03 | Compatibilidad | La interfaz debe conservar sus funciones en móvil, tableta y escritorio. | Capturas en 390 px, 768 px y 1440 px. |
| RNF-04 | Seguridad | Una persona no puede consultar ni modificar mascotas de otro propietario. | Prueba con dos cuentas y respuestas HTTP. |
| RNF-05 | Confidencialidad | No se publican secretos ni contraseñas en texto plano. | Revisión de configuración y repositorio. |
| RNF-06 | Fiabilidad | Un error del backend debe mostrar un mensaje entendible y permitir reintentar. | Prueba con respuestas 4xx/5xx. |
| RNF-07 | Consistencia | La solicitud conserva la relación entre propietario, mascota, servicio y franja. | Pruebas de creación, duplicado y cancelación. |
| RNF-08 | Desempeño | El listado de servicios y el guardado de una mascota deben responder en menos de tres segundos en condiciones normales. | Se comprueba con DevTools o `curl` durante la verificación local. |
| RNF-09 | Mantenibilidad | Las reglas principales están separadas por dominio, aplicación y adaptadores. | Estructura Clean Architecture y pruebas automatizadas. |
| RNF-10 | Portabilidad | El proyecto debe iniciar desde un clon limpio con Podman Compose. | Prueba desde otro equipo y captura de puertos. |

## Clean Architecture

El backend se divide en tres niveles claros:

- **Dominio:** entidades, valores y reglas propias de PetCare.
- **Aplicación:** casos de uso y puertos que expresan lo que el sistema necesita.
- **Infraestructura:** controladores HTTP, JPA, PostgreSQL, mapeadores y configuración.

Esta separación permite cambiar la forma de persistir o exponer la información sin
trasladar reglas de negocio al controlador. El detalle está documentado en
[`docs/04-arquitectura/DECISIONES-BACKEND.md`](../../04-arquitectura/DECISIONES-BACKEND.md).

## Design Thinking

### Empatizar

Se observaron las dificultades de quienes necesitan encontrar cuidado para una mascota:
información repartida, horarios poco claros y confirmaciones difíciles de conservar.

### Definir

El problema se formuló alrededor de la necesidad de centralizar la consulta y la
solicitud, sin obligar a la persona a repetir la misma información en varios canales.

### Idear

Se consideraron una agenda de contactos, un catálogo informativo y una plataforma de
solicitudes. Se eligió el catálogo con franjas porque permite validar disponibilidad y
dejar un historial consultable.

### Prototipar y probar

El prototipo se llevó a Figma y después a una maquetación funcional con React, CSS y
JavaScript. Las pantallas principales son login, registro, inicio, mascotas, servicios,
detalle con franjas y solicitudes.

## Scrum y planificación

El trabajo se organizó en incrementos cortos:

1. **Investigación:** problema, usuarios, POV y recorrido.
2. **Diseño:** user flow, UI Kit, wireframes y prototipo.
3. **MVP funcional:** cuentas, mascotas, servicios, solicitudes e historial.
4. **Validación:** pruebas técnicas, usabilidad y documentación.

El tablero de GitHub Projects y las evidencias deben enlazarse desde la entrega cuando
el enlace verificable esté disponible.

## Fuentes

- Beck, K., et al. (2001). *Manifiesto por el desarrollo ágil de software*.
  https://agilemanifesto.org/iso/es/manifesto.html
- GitHub. (s. f.). *Acerca de Projects*.
  https://docs.github.com/es/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects
- ISO 25000. (s. f.). *ISO/IEC 25010: Modelo de calidad del producto software*.
  https://iso25000.com/index.php/normas-iso-25000/iso-25010
- Schwaber, K., & Sutherland, J. (2020). *La guía de Scrum*.
  https://scrumguides.org/
