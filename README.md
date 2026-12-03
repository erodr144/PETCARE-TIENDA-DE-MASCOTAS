# PetCare · Tienda de mascotas

PetCare es una aplicación web académica para organizar el cuidado de las mascotas.
El recorrido principal es sencillo: crear una cuenta, registrar una mascota,
consultar un servicio, escoger una franja y revisar o cancelar la solicitud.

## Accesos principales

- [Aplicación funcional de PetCare](https://petcare.desarrolloplus.qzz.io/)
- [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1)
- [Archivo editable y UI Kit en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1)
- [Video de validación del flujo](https://youtu.be/6Y-n2TPvpE0)

## Arranque rápido

Se necesita tener instalados Podman y `podman-compose`. El repositorio no instala
programas en el equipo ni guarda contraseñas reales.

Desde la raíz del proyecto se ejecuta un solo comando:

```bash
bash ./deploy/scripts/up-local.sh
```

Después se abre <http://localhost:5173>. El comando construye las imágenes y levanta
los tres servicios locales:

| Servicio | Contenedor | Puerto |
| --- | --- | --- |
| Interfaz React y Vite | `petcare-frontend` | 5173 |
| API Spring Boot | `petcare-backend` | 8081 en el equipo, 8080 dentro del contenedor |
| PostgreSQL | `petcare-db` | 5432 solo en localhost |

Para detener el entorno:

```bash
bash ./deploy/scripts/down-local.sh
```

## Pruebas automáticas del frontend

Las pruebas del frontend se ejecutan de forma independiente del backend, usando
Vitest, Testing Library y un navegador simulado con `jsdom`. Esto permite validar
los recorridos de la interfaz sin enviar datos reales ni depender de que el túnel
de producción esté disponible.

Desde la carpeta `frontend` se puede ejecutar:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm run test:coverage
pnpm run build
```

La suite verifica autenticación, registro, modo demo, persistencia de sesión,
navegación, mascotas, catálogo de servicios, franjas disponibles, solicitudes,
cancelación y manejo de errores de red. La cobertura se mide sobre el código fuente
de `src`, excluye únicamente el punto de montaje `main.jsx` y exige como mínimo
85% en líneas, statements, funciones y ramas. El reporte HTML se genera en
`frontend/coverage/`, una carpeta local que no se publica en Git.

La última verificación local registrada alcanzó 26 pruebas exitosas, 97,43% en
líneas y statements, 95,74% en funciones y 88,93% en ramas. Estos valores son una
evidencia de la versión revisada, no reemplazan la comprobación manual del recorrido
ni la validación integrada con el backend.

## Qué permite hacer

- crear una cuenta e iniciar sesión;
- registrar, consultar y eliminar mascotas cuando la regla del negocio lo permite;
- consultar servicios, detalles y franjas disponibles;
- crear una solicitud para una mascota;
- consultar el historial y cancelar una solicitud pendiente;
- impedir reservas duplicadas mediante una respuesta de conflicto `409`.

## Tecnologías

- React 19, Vite y pnpm en el frontend;
- Java 17, Spring Boot y Maven en el backend;
- PostgreSQL 17;
- Podman y Podman Compose;
- Clean Architecture en el backend;
- Figma para el prototipo y los flujos de navegación.

## Recorrido para la demostración

1. Seleccionar **Crear cuenta** y registrar un propietario.
2. Entrar a **Mis mascotas** y registrar una mascota.
3. Entrar a **Servicios** y abrir el detalle de un servicio.
4. Elegir una franja libre, seleccionar la mascota y enviar la solicitud.
5. Revisar la solicitud en **Solicitudes**.
6. Cancelarla y confirmar que la franja queda disponible otra vez.

## Documentación

- [Documentación general](docs/README.md)
- [Documentación funcional](docs/01-general/DOCUMENTACION-FUNCIONAL.md)
- [Documentación técnica general](docs/05-tecnica/00-GENERAL.md)
- [Documentación técnica del frontend](docs/05-tecnica/01-FRONTEND.md)
- [Documentación técnica del backend](docs/05-tecnica/02-BACKEND.md)
- [Guía de funcionamiento](docs/01-general/GUIA-FUNCIONAMIENTO.md)
- [Entrega consolidada de análisis y diseño](docs/01-general/ENTREGA-CONSOLIDADA.md)
- [Historias de usuario](docs/02-requisitos/HISTORIAS-DE-USUARIO.md)
- [Criterios de aceptación](docs/02-requisitos/CRITERIOS-DE-ACEPTACION.md)
- [Análisis y diseño del MVP](docs/03-diseno/analisis-y-diseno/analisis-y-diseno.md)
- [Registro de verificación local](docs/06-evidencias/VERIFICACION-LOCAL.md)
- [Decisiones de Clean Architecture](docs/04-arquitectura/DECISIONES-BACKEND.md)
- [User flow](docs/03-diseno/analisis-y-diseno/assets/user-flow-petcare.svg)
- [Wireframe de login](docs/03-diseno/wireframes/login-wireframe.svg)
- [Prototipo editable en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1)
- [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1)

## Instalación en otro equipo

La aplicación se puede ejecutar en cualquier equipo con Podman y Compose. Copia
`.env.example` a `.env`, ajusta únicamente las variables del entorno y ejecuta el
script local. Nunca se deben subir `.env`, contraseñas, tokens ni claves privadas.

## Repositorio

<https://github.com/erodr144/PETCARE-TIENDA-DE-MASCOTAS>

## Licencia

Este proyecto utiliza la licencia MIT. Consulta [LICENSE](LICENSE).
