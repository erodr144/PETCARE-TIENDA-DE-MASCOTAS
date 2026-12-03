# Verificación local del backend

Este documento registra únicamente las comprobaciones del backend de PetCare.

La interfaz y sus resultados se documentan por separado en la rama `frontendpetcare`.

## Comandos ejecutados

```bash
cd backend
./mvnw -B -DargLine='-javaagent:/home/overlord/.m2/repository/net/bytebuddy/byte-buddy-agent/1.18.15/byte-buddy-agent-1.18.15.jar' -Dtest='!PetcareBackendApplicationTests' test
./mvnw -B test
./mvnw -B -DskipTests package
```

## Resultados

| Verificación | Resultado | Observación |
| --- | --- | --- |
| Pruebas de dominio, servicios, mapeadores y controladores | 215 de 215 exitosas | Suite aislada sin conexión externa a PostgreSQL |
| Suite completa de Maven | 215 de 216 | `contextLoads` necesita PostgreSQL activo en `localhost:5432` |
| Compilación del backend | Exitosa | Las clases se compilaron correctamente |
| Empaquetado del backend | Exitoso | Se generó el JAR ejecutable |
| Sintaxis de scripts | Correcta | Se validaron los scripts de despliegue |
| Integración con contenedores | Pendiente en este entorno | Podman no pudo crear el espacio de nombres requerido |

## Interpretación

Las pruebas de dominio, aplicación, mapeadores y controladores no presentaron fallos.

La única prueba pendiente de completar localmente es `PetcareBackendApplicationTests.contextLoads`.

La falla observada corresponde a la ausencia de PostgreSQL en `localhost:5432`, no a un error de las pruebas aisladas del backend.

La validación final con Compose debe ejecutarse en un equipo que permita iniciar PostgreSQL y los contenedores del proyecto.
