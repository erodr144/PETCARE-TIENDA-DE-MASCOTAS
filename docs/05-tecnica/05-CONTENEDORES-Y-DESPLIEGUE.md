# 6. Contenedores y despliegue interno

## 6.1 Propósito

PetCare se ejecuta como una solución autocontenida.

El despliegue interno reúne el frontend, el backend y PostgreSQL en una red privada de Compose, sin depender de servicios externos ni de configuraciones específicas del equipo del autor.

## 6.2 Servicios del entorno

El archivo `compose.yaml` de la raíz define los siguientes servicios:

| Servicio | Contenedor | Puerto local | Responsabilidad |
| --- | --- | --- | --- |
| PostgreSQL | `petcare-db` | `127.0.0.1:5432` | Persistencia de propietarios, mascotas, servicios y solicitudes |
| Backend | `petcare-backend` | `127.0.0.1:8081 -> 8080` | API REST y reglas de negocio |
| Frontend | `petcare-frontend` | `127.0.0.1:5173` | Interfaz React servida mediante Nginx |

El backend se comunica con PostgreSQL usando el nombre interno `db`.

El frontend consulta el backend mediante la API configurada para el entorno local y Nginx dispone el proxy interno `/api/` cuando la aplicación se sirve en una misma red.

## 6.3 Requisitos del equipo

Se necesita:

- Podman;
- `podman compose` o `podman-compose`;
- Git;
- un navegador web.

No se instala Node, Java, Maven ni PostgreSQL directamente en el equipo.

Las imágenes de los contenedores incluyen las herramientas necesarias para construir y ejecutar la aplicación.

## 6.4 Configuración inicial

Desde la raíz del repositorio:

```bash
cp .env.example .env
```

El archivo `.env` es privado y no debe versionarse.

Los valores de desarrollo incluidos en `.env.example` permiten iniciar una instalación local para demostración.

## 6.5 Inicio y detención

Inicio recomendado:

```bash
bash ./deploy/scripts/up-local.sh
```

El script construye las imágenes, crea la red interna, espera la base de datos y levanta los tres servicios.

Para ejecutar la verificación completa:

```bash
bash ./deploy/scripts/verify-local.sh
```

La verificación comprueba que el frontend responda, que el backend entregue servicios con franjas disponibles y que las pruebas automatizadas terminen correctamente.

Para detener los contenedores sin borrar los datos persistentes:

```bash
bash ./deploy/scripts/down-local.sh
```

También se puede utilizar Compose directamente:

```bash
podman compose up -d --build
podman compose ps
podman compose down
```

## 6.6 Persistencia

Compose crea volúmenes administrados para PostgreSQL, las dependencias de Maven y el directorio de compilación del backend. `podman compose down` no elimina esos volúmenes.

La eliminación de datos solo debe hacerse de forma explícita con `podman compose down -v` cuando se quiera reiniciar completamente el entorno de demostración.

## 6.7 Comprobaciones operativas

```bash
podman ps
curl -I http://localhost:5173
curl -i http://localhost:8081/services
podman logs --tail=100 petcare-frontend
podman logs --tail=100 petcare-backend
```

El resultado esperado es una respuesta HTTP exitosa del frontend, una lista de servicios desde el backend y tres contenedores activos.

Si el detalle de un servicio no muestra franjas, se debe revisar el log del backend y la disponibilidad persistida en PostgreSQL antes de registrar una solicitud.
