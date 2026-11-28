# 7. Pruebas, operación y seguridad

## 7.1 Pruebas automatizadas

Las pruebas del backend se ubican en `backend/src/test/java` y cubren varias capas:

| Grupo | Qué verifica |
| --- | --- |
| Dominio y value objects | Validaciones, estados y reglas pequeñas |
| Servicios de aplicación | Casos de uso y restricciones del negocio |
| Mapeadores | Conversión entre dominio, persistencia y respuesta |
| Controladores | Contratos HTTP y códigos de respuesta |
| Contexto de aplicación | Configuración de Spring y arranque |

Ejecución:

```bash
cd backend
./mvnw test
```

La prueba completa requiere que las dependencias definidas por el proyecto estén
disponibles y que el contexto pueda inicializarse según la configuración de pruebas.

## 7.2 Verificación funcional del MVP

El recorrido mínimo que debe verificarse en la interfaz es:

1. Crear una cuenta.
2. Iniciar sesión.
3. Registrar una mascota.
4. Consultar servicios.
5. Abrir el detalle de un servicio.
6. Elegir una franja libre.
7. Crear una solicitud.
8. Consultar el historial.
9. Cancelar la solicitud pendiente.
10. Confirmar que la franja vuelve a quedar disponible.

Los resultados reales se registran en `docs/06-evidencias/VERIFICACION-LOCAL.md`. No se
deben presentar tiempos, respuestas o capturas que no hayan sido observados.

## 7.3 Diagnóstico por capas

```text
Frontend → navegador y pestaña Network
Backend  → logs del contenedor y respuesta HTTP
Base     → healthcheck, logs y estado del volumen
```

Los errores de integración deben relacionarse con su código HTTP. Un `409`, por
ejemplo, representa un conflicto de datos o de disponibilidad, no necesariamente una
caída del servidor.

## 7.4 Seguridad aplicada

- Las contraseñas se almacenan como hash mediante el servicio de codificación.
- Las credenciales se reciben por variables de entorno.
- Los archivos `.env` reales están excluidos de Git.
- PostgreSQL se publica solo en loopback en el compose local.
- En Compose, la base de datos y el backend se mantienen dentro de la red interna del proyecto.
- Los DTO evitan exponer directamente entidades JPA.
- Las consultas de mascotas y solicitudes se acotan al propietario o participante que
  corresponde.
- Las acciones sensibles validan rol, pertenencia y estado de la solicitud.

## 7.5 Límites actuales y próximos controles

- El frontend conserva un objeto de propietario en `localStorage`; para producción se
  debe incorporar una estrategia formal de sesión y expiración.
- Las migraciones de esquema deben evolucionar desde `ddl-auto: update` hacia una
  herramienta versionada antes de operar con datos críticos.
- Los logs de producción deben centralizarse y evitar información sensible.
- Las variables privadas del entorno deben mantenerse fuera del repositorio y nunca
  incluirse en capturas o documentación pública.
- Las pruebas de carga y recuperación de respaldos deben ejecutarse antes de un uso
  productivo.
