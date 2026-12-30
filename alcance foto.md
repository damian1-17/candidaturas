# Implementación de carga de fotografía del postulante

Necesito incorporar al formulario de inscripción de candidaturas IEEE-UTN 2027 un campo que permita al postulante cargar su fotografía personal.

## 1. Objetivo

Agregar una sección denominada **Fotografía del postulante**, donde cada persona pueda seleccionar y subir una fotografía desde su dispositivo.

La fotografía se utilizará para identificar visualmente al postulante dentro de la plataforma y en los procesos administrativos de la Comisión Electoral.

## 2. Interfaz de usuario

Implementar un componente de carga de fotografías que incluya:

- Un área visual para seleccionar o arrastrar una imagen.
- Un botón denominado «Seleccionar fotografía».
- Vista previa de la imagen seleccionada.
- Opción para reemplazar la fotografía.
- Opción para eliminar la fotografía antes de enviar el formulario.
- Indicador de carga mientras se procesa la imagen.
- Mensajes claros de éxito y error.

La vista previa debe mostrarse en formato cuadrado, preferiblemente con proporción 1:1, utilizando `object-fit: cover` y bordes redondeados.

Mantener la identidad visual existente de la plataforma y garantizar compatibilidad con dispositivos móviles.

## 3. Requisitos de la fotografía

Establecer las siguientes restricciones:

- Formatos permitidos: JPG, JPEG, PNG y WEBP.
- Tamaño máximo: 5 MB.
- La fotografía debe mostrar claramente el rostro del postulante.
- Preferiblemente utilizar una fotografía tipo retrato, con el rostro centrado y buena iluminación.
- Rechazar archivos que no correspondan a los formatos permitidos.
- Validar el tamaño del archivo tanto en frontend como en backend.

Mostrar las recomendaciones antes de seleccionar la imagen.

## 4. Integración con Supabase Storage

Utilizar Supabase Storage para almacenar las fotografías.

Antes de implementar:

1. Revisar la configuración actual de Supabase.
2. Comprobar si existe un bucket destinado a documentos o fotografías.
3. Si no existe uno adecuado, crear un bucket denominado `candidate-photos`.
4. Configurarlo como privado.
5. Establecer políticas de acceso para evitar que usuarios no autorizados puedan cargar, modificar o consultar fotografías de otros postulantes.

Organizar los archivos utilizando una estructura que permita identificar al propietario de cada fotografía, por ejemplo:

`candidate-photos/{user_id}/profile.{extension}`

No utilizar la clave `service_role` en el frontend.

Las operaciones que requieran privilegios administrativos deben ejecutarse exclusivamente desde el servidor.

## 5. Persistencia en la base de datos

Revisar la estructura actual de las tablas relacionadas con las inscripciones.

Almacenar en el registro del postulante la referencia de su fotografía, preferiblemente mediante una columna:

`photo_path`

Guardar la ruta del archivo dentro del bucket, no una URL pública permanente.

Si es necesario modificar la estructura de la base de datos, proporcionar el script SQL correspondiente.

Garantizar que la fotografía quede vinculada correctamente a la inscripción del postulante.

## 6. Seguridad y validaciones

Implementar las siguientes medidas:

- Validar el formato y tamaño del archivo en el servidor.
- No confiar exclusivamente en el atributo `accept` del input.
- Verificar el tipo MIME real del archivo.
- Evitar nombres de archivo proporcionados directamente por el usuario.
- Evitar que un postulante pueda reemplazar fotografías pertenecientes a otros usuarios.
- Aplicar políticas RLS cuando corresponda.
- No exponer claves privadas ni credenciales.
- Evitar archivos huérfanos cuando se elimine o reemplace una fotografía.

## 7. Comportamiento del formulario

- La fotografía debe ser obligatoria para completar la inscripción.
- No permitir enviar el formulario mientras la fotografía esté cargándose.
- Si ocurre un error durante la carga, permitir volver a intentarlo.
- Si el postulante reemplaza la fotografía, actualizar la referencia almacenada.
- Si el usuario abandona el formulario, evitar guardar referencias a archivos que no estén asociados a una inscripción válida.

## 8. Visualización posterior

La fotografía debe poder visualizarse posteriormente en:

- Detalle de la inscripción del postulante.
- Panel administrativo de la Comisión Electoral.
- Vista de revisión de candidaturas.

Para mostrar fotografías almacenadas en el bucket privado, utilizar URLs firmadas con tiempo de expiración o el mecanismo seguro que corresponda a la arquitectura existente.

## 9. Consideraciones técnicas

- Inspeccionar primero la arquitectura actual del proyecto.
- Reutilizar componentes y estilos existentes.
- Mantener compatibilidad con Next.js, TypeScript y Supabase.
- No alterar funcionalidades existentes del formulario.
- Evitar duplicar lógica de carga de archivos.
- Implementar un componente reutilizable.
- Mantener la compatibilidad con el despliegue en Vercel.

## 10. Resultado esperado

El postulante debe poder seleccionar una fotografía, visualizarla antes de enviarla, reemplazarla o eliminarla y finalmente completar su inscripción.

La imagen debe almacenarse de forma segura en Supabase Storage y quedar correctamente vinculada al registro del postulante.

Implementar la funcionalidad completa, incluyendo frontend, backend, almacenamiento, validaciones y persistencia.

Antes de realizar modificaciones, revisar los archivos existentes y determinar cuáles deben actualizarse. No reconstruir funcionalidades que ya están implementadas.