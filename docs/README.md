# Documentación y evidencias

Esta carpeta reúne la información que acompaña al código de PetCare.

Cada documento tiene un propósito distinto para que la revisión sea fácil.

## Documentos principales

| Documento | Para qué sirve |
| --- | --- |
| [Documentación funcional](01-general/DOCUMENTACION-FUNCIONAL.md) | Alcance, requisitos, historias y pruebas funcionales |
| [Documentación técnica general](05-tecnica/00-GENERAL.md) | Visión completa de la solución y sus conexiones |
| [Documentación técnica del frontend](05-tecnica/01-FRONTEND.md) | React, componentes, estado, estilos y API |
| [Documentación técnica del backend](05-tecnica/02-BACKEND.md) | Spring Boot, Clean Architecture, POO y casos de uso |
| [Guía de funcionamiento](01-general/GUIA-FUNCIONAMIENTO.md) | Pasos para ejecutar y demostrar el MVP |
| [Despliegue interno](../deploy/scripts/up-local.sh) | Inicio de frontend, backend y PostgreSQL con Compose |
| [Integración continua](../.github/workflows/ci.yml) | Validaciones automáticas de frontend y backend |
| [Entrega consolidada](01-general/ENTREGA-CONSOLIDADA.md) | Texto base para organizar el informe académico |
| [Historias de usuario](02-requisitos/HISTORIAS-DE-USUARIO.md) | Necesidades del propietario, alcance y trazabilidad |
| [Criterios de aceptación](02-requisitos/CRITERIOS-DE-ACEPTACION.md) | Validaciones Dado / Cuando / Entonces separadas por historia, sin puntajes |
| [Verificación local](06-evidencias/VERIFICACION-LOCAL.md) | Comprobaciones reproducibles y criterios de revisión |
| [Análisis y diseño](03-diseno/analisis-y-diseno/analisis-y-diseno.md) | Problema, requisitos, Design Thinking y planificación |

## Mapa de carpetas

```text
docs/
├── 01-general/       Documentación funcional, guía y entrega
├── 02-requisitos/    Historias de usuario y criterios de aceptación
├── 03-diseno/        Análisis, user flow, wireframes y prototipo
├── 04-arquitectura/  Diagramas y decisiones técnicas
├── 05-tecnica/       Documento general, frontend, backend, API y operación
└── 06-evidencias/    Verificación local y evidencias de pruebas
```

Cada carpeta tiene un propósito diferente, los números indican el orden recomendado de lectura y evitan mezclar el informe académico con los detalles técnicos del código.

## Material de diseño

- [`03-diseno/analisis-y-diseno/`](03-diseno/analisis-y-diseno/), problema, POV, user flow, requisitos y Design Thinking.
- [`03-diseno/analisis-y-diseno/assets/`](03-diseno/analisis-y-diseno/assets/), user flow y mapa de usuario en SVG y PNG.
- [`03-diseno/wireframes/`](03-diseno/wireframes/), wireframe de inicio de sesión.
- [`04-arquitectura/`](04-arquitectura/), diagramas de contexto, componentes, contenedores y despliegue.
- [`05-tecnica/`](05-tecnica/), frontend, backend, base de datos, API, despliegue y pruebas.
- [`03-diseno/prototipo/`](03-diseno/prototipo/), enlace al archivo editable de Figma y material de apoyo.

## Enlaces del prototipo

| Enlace | Uso |
| --- | --- |
| [Archivo editable en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1) | Revisar pantallas, UI Kit, wireframes y conexiones |
| [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1) | Recorrer las interacciones del prototipo |
| [Video de validación](https://youtu.be/6Y-n2TPvpE0) | Revisar el recorrido funcional y la demostración del prototipo |

El enlace permite revisar las pantallas, los wireframes y las conexiones del flujo.

El archivo editable depende de los permisos configurados en Figma, el prototipo navegable se utiliza para revisar el recorrido de las pantallas.

## Sobre las imágenes

Las imágenes que estén dentro del repositorio sí aparecen en GitHub después de hacer commit y push.

Las imágenes que solo estén en el computador o en el documento Word no aparecen automáticamente.

Por eso cada imagen incluida debe tener una carpeta, un nombre descriptivo y una referencia desde un documento.

No se deben incluir capturas con nombres completos, correos, tokens, contraseñas o datos de otras personas.

Antes de publicar una captura conviene revisar su contenido.
