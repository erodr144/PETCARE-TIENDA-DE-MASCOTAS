# Documentación técnica modular

Esta carpeta contiene los capítulos técnicos de PetCare, cada capítulo explica una capa concreta del sistema y mantiene la relación con las demás capas, el documento `00-GENERAL.md` funciona como explicación general y punto de entrada, los demás archivos contienen el detalle ampliado de cada responsabilidad.

La documentación queda separada en tres niveles, el documento general explica cómo funciona la solución completa, el documento del frontend explica la interfaz y el documento del backend explica la API, el dominio, la persistencia y la programación orientada a objetos.

## Orden recomendado de lectura

1. [Documento técnico general](00-GENERAL.md)
2. [Frontend](01-FRONTEND.md)
3. [Backend y programación orientada a objetos](02-BACKEND.md)
4. [Base de datos](03-BASE-DE-DATOS.md)
5. [API y contratos de integración](04-API-INTEGRACION.md)
6. [Contenedores y despliegue](05-CONTENEDORES-Y-DESPLIEGUE.md)
7. [Pruebas, operación y seguridad](06-PRUEBAS-OPERACION-Y-SEGURIDAD.md)

## Documentos principales por área

| Documento | Alcance |
| --- | --- |
| `00-GENERAL.md` | Visión general, arquitectura, conexiones y forma de ejecución |
| `01-FRONTEND.md` | React, componentes, estado, estilos, API y experiencia de usuario |
| `02-BACKEND.md` | Spring Boot, Clean Architecture, POO, casos de uso y reglas de negocio |
| `03-BASE-DE-DATOS.md` | PostgreSQL, entidades, relaciones, restricciones y persistencia |
| `04-API-INTEGRACION.md` | Endpoints, contratos, respuestas y comunicación entre capas |

El documento general no reemplaza los documentos por área, sirve para comprender el sistema antes de entrar al detalle, el capítulo del frontend se puede leer de forma independiente para evaluar la tecnología visual y el capítulo del backend se puede leer de forma independiente para evaluar la arquitectura y la implementación del servidor.

## Criterio de documentación

El contenido se basa en la implementación actual del repositorio, cuando una capacidad existe en el backend pero todavía no tiene una pantalla completa en el frontend, se identifica como capacidad preparada para ampliación y no como una función terminada del MVP, esta separación evita presentar como terminada una pantalla que todavía no existe.

## Mapa rápido

| Bloque | Responsabilidad principal | Ubicación de referencia |
| --- | --- | --- |
| Frontend | Pantallas, estado de sesión, formularios y consumo HTTP | `frontend/src/` |
| Backend | Casos de uso, reglas de negocio y API REST | `backend/src/main/java/` |
| Persistencia | Entidades JPA, repositorios y PostgreSQL | `backend/src/main/java/.../infrastructure/` |
| Integración | Contratos entre navegador, API y base de datos | `frontend/src/api.js`, controladores y DTO |
| Despliegue | Construcción y ejecución interna con contenedores | `compose.yaml`, `deploy/scripts/` |
| Verificación | Pruebas automatizadas y evidencias | `backend/src/test/`, `docs/06-evidencias/` |

## Documentos relacionados

- [Decisiones del backend](../04-arquitectura/DECISIONES-BACKEND.md)
- [Diagramas de arquitectura](../04-arquitectura/README.md)
- [Documentación funcional](../01-general/DOCUMENTACION-FUNCIONAL.md)
- [Guía de funcionamiento](../01-general/GUIA-FUNCIONAMIENTO.md)
