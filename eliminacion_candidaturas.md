# Implementación de eliminación de candidaturas – Comisión Electoral IEEE-UTN 2027

## 1. Objetivo

Incorporar en el panel administrativo de la Comisión Electoral una funcionalidad que permita eliminar candidaturas registradas en la plataforma.

Esta funcionalidad estará destinada exclusivamente a los administradores autorizados y permitirá gestionar candidaturas duplicadas, registradas por error o que deban retirarse del proceso electoral.

## 2. Ubicación de la funcionalidad

Incorporar una acción denominada **Eliminar candidatura** en la interfaz de administración.

La opción debe estar disponible en:

- Listado general de candidaturas.
- Vista de detalles de cada candidatura.

Utilizar un botón o menú de acciones que permita identificar claramente esta operación.

## 3. Confirmación de eliminación

Antes de ejecutar la eliminación, mostrar un cuadro de confirmación que incluya:

- Nombre completo del postulante.
- Cargo al que se postula.
- Correo electrónico registrado.
- Advertencia sobre las consecuencias de la operación.

Solicitar una confirmación explícita mediante un botón denominado «Confirmar eliminación».

Incluir también una opción «Cancelar».

No ejecutar ninguna eliminación sin confirmación del administrador.

## 4. Permisos y seguridad

Restringir esta funcionalidad exclusivamente a usuarios con permisos administrativos autorizados.

- Los administradores con rol `super_admin` podrán eliminar cualquier candidatura.
- Los demás roles administrativos no podrán eliminar candidaturas, salvo que el sistema ya contemple explícitamente ese permiso.
- Los postulantes no podrán eliminar candidaturas desde su cuenta.
- Validar los permisos en el backend, no únicamente ocultando el botón en el frontend.
- Aplicar las políticas RLS correspondientes.

## 5. Eliminación de información relacionada

Revisar las relaciones existentes en Supabase antes de implementar la operación.

Al eliminar una candidatura, gestionar correctamente la información asociada:

- Registro principal de la candidatura.
- Fotografía del postulante almacenada en Supabase Storage.
- Documentos adjuntos asociados a la candidatura, si existen.
- Registros dependientes que deban eliminarse conforme al modelo de datos.

Evitar eliminar información personal o registros que puedan estar asociados a otras candidaturas o procesos.

Implementar una operación consistente para evitar eliminaciones parciales.

## 6. Auditoría de la operación

Registrar cada eliminación en un historial de auditoría que permita identificar:

- Identificador de la candidatura eliminada.
- Nombre del postulante.
- Correo electrónico.
- Cargo al que se postulaba.
- Administrador que ejecutó la eliminación.
- Fecha y hora de la operación.
- Motivo de la eliminación.

El motivo debe ser solicitado al administrador antes de confirmar la operación.

El historial de auditoría no debe eliminarse junto con la candidatura.

## 7. Experiencia de usuario

Implementar los siguientes comportamientos:

- Mostrar un indicador de procesamiento mientras se ejecuta la eliminación.
- Deshabilitar temporalmente el botón para evitar solicitudes duplicadas.
- Mostrar una notificación cuando la operación finalice correctamente.
- Mostrar mensajes claros si ocurre algún error.
- Actualizar automáticamente el listado de candidaturas después de una eliminación exitosa.
- Evitar que el administrador tenga que recargar manualmente la página.

## 8. Consideraciones técnicas

- Inspeccionar primero la estructura actual del proyecto.
- Revisar las tablas, relaciones, políticas RLS y buckets existentes en Supabase.
- Reutilizar la arquitectura y componentes actuales.
- Ejecutar las operaciones privilegiadas exclusivamente desde el servidor.
- No exponer la clave `SUPABASE_SERVICE_ROLE_KEY`.
- Utilizar transacciones cuando corresponda para mantener la integridad de la base de datos.
- Gestionar los archivos de Supabase Storage de forma segura.
- No modificar otras funcionalidades del proceso de inscripción.

## 9. Resultado esperado

La Comisión Electoral debe poder eliminar una candidatura desde el panel administrativo, previa confirmación y justificación de la operación.

La eliminación debe ejecutarse de forma segura, respetando los permisos establecidos, gestionando los archivos asociados y conservando un registro de auditoría que permita conocer quién realizó la operación y por qué.

Antes de implementar, analizar la arquitectura existente y determinar los archivos y modificaciones SQL necesarios. No reconstruir módulos que ya funcionan.