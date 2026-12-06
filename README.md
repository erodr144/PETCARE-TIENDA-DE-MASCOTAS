# PetCare · Tienda de mascotas

PetCare es una aplicación web para organizar el cuidado de las mascotas.

El recorrido principal es sencillo, crear una cuenta, registrar una mascota, consultar un servicio, escoger una franja y revisar o cancelar la solicitud.

## Accesos principales

- [Aplicación funcional de PetCare](https://petcare.desarrolloplus.qzz.io/)
- [Prototipo navegable en Figma](https://www.figma.com/proto/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=1-104&p=f&t=siaqhkVdQb6ppfpl-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A35&show-proto-sidebar=1)
- [Archivo editable y UI Kit en Figma](https://www.figma.com/design/xW9hgPnPfyJYfWIxTgceb6/PetCare-%E2%80%94-Wireframes?node-id=0-1&m=dev&t=HgUFuiMyQZgx0eLL-1)
- [Video de validación del flujo](https://youtu.be/F8AVAQMUhD0)

## Arranque rápido

Se necesita tener instalados Podman y `podman-compose`.

El repositorio no instala programas en el equipo ni guarda contraseñas reales.

Desde la raíz del proyecto se ejecuta un solo comando:

```bash
bash ./deploy/scripts/up-local.sh
```

Después se abre <http://localhost:5173>.

El comando construye las imágenes y levanta los tres servicios locales.

| Servicio | Contenedor | Puerto |
| --- | --- | --- |
| Interfaz React y Vite | `petcare-frontend` | 5173 |
| API Spring Boot | `petcare-backend` | 8081 en el equipo, 8080 dentro del contenedor |
| PostgreSQL | `petcare-db` | 5432 solo en localhost |

Para detener el entorno:

```bash
bash ./deploy/scripts/down-local.sh
```

## Pruebas del frontend

La interfaz se puede revisar sin levantar el backend ni depender del túnel de producción, para eso se preparó una batería de pruebas que simula el navegador y permite recorrer las pantallas con datos controlados.

Así se puede comprobar el comportamiento de la aplicación en este equipo antes de publicarla.

Desde la carpeta `frontend` se ejecutan estos comandos.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm run test:coverage
pnpm run build
```

Las pruebas revisan el inicio de sesión, el registro, el modo demo, la sesión guardada, la navegación, las mascotas, los servicios, las franjas disponibles, las solicitudes, la cancelación y los errores de conexión.

También se mide la cobertura del código fuente y se exige como mínimo un ochenta y cinco por ciento en las líneas, las funciones, las ramas y las instrucciones.

El reporte queda en una carpeta local y no se publica en Git.

La última revisión dejó los siguientes resultados.

| Verificación | Resultado |
| --- | --- |
| Pruebas del frontend | 26 de 26 exitosas |
| Líneas e instrucciones | 97,43 por ciento |
| Funciones | 95,74 por ciento |
| Ramas | 88,93 por ciento |
| Compilación de producción | Exitosa |

Estos datos sirven como evidencia de la versión revisada y se deben acompañar con la comprobación manual del recorrido y con la validación integrada del backend.

## Qué permite hacer

- crear una cuenta e iniciar sesión;
- registrar, consultar y eliminar mascotas cuando la regla del negocio lo permite;
- consultar servicios, detalles y franjas disponibles;
- crear una solicitud para una mascota;
- consultar el historial y cancelar una solicitud pendiente;
- impedir reservas duplicadas mediante una respuesta de conflicto `409`.

El modo demo permite recorrer la interfaz sin crear una cuenta ni guardar operaciones reales.

Puede mostrar el catálogo, consultar detalles y seleccionar una franja cuando el backend está disponible, pero no crea solicitudes ni permite cancelarlas.

Después de seleccionar una franja, solicita iniciar sesión o crear una cuenta.

El historial y la cancelación solo están disponibles para una cuenta autenticada, y las mascotas creadas en demo se mantienen durante la sesión actual del navegador.

## Tecnologías

- React 19, Vite y pnpm en el frontend;
- Java 17, Spring Boot y Maven en el backend;
- PostgreSQL 17;
- Podman y Podman Compose;
- Clean Architecture en el backend;
- Figma para el prototipo y los flujos de navegación.

## Recorrido con una cuenta real

1. Seleccionar **Crear cuenta** y registrar un propietario.
2. Entrar a **Mis mascotas** y registrar una mascota.
3. Entrar a **Servicios** y abrir el detalle de un servicio.
4. Elegir una franja libre, seleccionar la mascota y enviar la solicitud.
5. Revisar la solicitud en **Solicitudes**.
6. Cancelarla y confirmar que la franja queda disponible otra vez.

Para mostrar únicamente la interfaz se puede seleccionar **Explorar modo demo**.

Ese recorrido es informativo, requiere que el backend responda para cargar servicios y franjas, y no reemplaza la validación con una cuenta real.

## Documentación

- [Documentación general](docs/README.md)
- [Documentación funcional](docs/01-general/DOCUMENTACION-FUNCIONAL.md)
- [Documentación técnica general](docs/05-tecnica/00-GENERAL.md)
- [Documentación técnica del frontend](docs/05-tecnica/01-FRONTEND.md)
- [Documentación técnica del backend](docs/05-tecnica/02-BACKEND.md)
- [Guía de funcionamiento](docs/01-general/GUIA-FUNCIONAMIENTO.md)
- [Entrega consolidada de análisis y diseño](docs/01-general/ENTREGA-CONSOLIDADA.md)
- [Entrega completa de Actividad 3](docs/01-general/ENTREGA-ACTIVIDAD-3.md)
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

La aplicación se puede ejecutar en cualquier equipo con Podman y Compose.

Copia `.env.example` a `.env`, ajusta únicamente las variables del entorno y ejecuta el script local.

Nunca se deben subir `.env`, contraseñas, tokens ni claves privadas.

## Repositorio

<https://github.com/erodr144/PETCARE-TIENDA-DE-MASCOTAS>

## Licencia

Este proyecto utiliza la licencia MIT.

Consulta [LICENSE](LICENSE).
