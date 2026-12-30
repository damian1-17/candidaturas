# PROMPT MAESTRO: PLATAFORMA DE CANDIDATURAS IEEE-UTN 2027

## 1. CONTEXTO DEL PROYECTO

Desarrolla una aplicación web full-stack para gestionar el proceso de inscripción, recepción, validación y revisión de candidaturas a los cargos directivos de la Rama Estudiantil IEEE de la Universidad Técnica del Norte (IEEE-UTN), para el período de gestión 2027.

La aplicación debe permitir que los estudiantes de la Universidad Técnica del Norte registren sus candidaturas a los diferentes cargos de la Rama Estudiantil, Capítulos Técnicos y Grupos de Afinidad.

Además, debe disponer de un panel administrativo privado desde el cual la comisión responsable pueda consultar las postulaciones, revisar los documentos adjuntos, verificar los requisitos y gestionar el estado de cada candidatura.

**Nombre del proyecto:** Candidaturas IEEE-UTN 2027.

**Objetivo principal:** Centralizar y digitalizar el proceso de recepción y revisión de candidaturas, reduciendo el trabajo administrativo y garantizando un registro organizado de los postulantes.

La aplicación debe ser sencilla, intuitiva, segura, responsive y fácil de mantener.

---

# 2. STACK TECNOLÓGICO OBLIGATORIO

Utiliza exclusivamente el siguiente stack tecnológico, evitando incorporar herramientas innecesarias.

### Frontend
- Next.js con App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui para componentes de interfaz.
- Lucide React para iconografía.

### Backend
- Next.js Server Actions.
- Next.js Route Handlers cuando corresponda.
- Validaciones mediante Zod.
- React Hook Form para gestionar los formularios.

### Base de datos y servicios
- Supabase PostgreSQL.
- Supabase Auth para autenticación administrativa.
- Supabase Storage para almacenar documentos.
- @supabase/ssr para gestionar sesiones y autenticación del lado del servidor.
- @supabase/supabase-js para interactuar con Supabase.

### Otras librerías
- Sonner para notificaciones.
- SheetJS (xlsx) para exportar información a Excel.
- date-fns para gestionar y formatear fechas.

### Despliegue
- GitHub para control de versiones.
- Vercel para publicar la aplicación.
- Supabase como servicio externo de base de datos y almacenamiento.

**Restricciones técnicas:**
- No utilizar Bootstrap.
- No utilizar Firebase.
- No implementar NestJS, Express ni un backend independiente.
- No utilizar microservicios.
- No incorporar Docker ni Redis.
- No utilizar datos simulados como sustituto de la persistencia real.
- No almacenar documentos directamente en la base de datos.
- No exponer credenciales privadas en el frontend.

La aplicación debe ser compatible con el despliegue en Vercel.

---

# 3. IDENTIDAD VISUAL Y EXPERIENCIA DE USUARIO

Diseñar una interfaz institucional inspirada en la identidad visual de IEEE.

### Paleta de colores
- Azul institucional como color principal.
- Blanco como fondo predominante.
- Gris claro para superficies secundarias.
- Gris oscuro para textos.
- Verde para estados aprobados.
- Amarillo o naranja para observaciones y pendientes.
- Rojo para errores y rechazos.

### Estilo visual
- Diseño moderno y minimalista.
- Interfaz limpia, sin elementos innecesarios.
- Bordes ligeramente redondeados.
- Sombras suaves.
- Tipografía legible.
- Iconografía consistente.
- Buena separación entre secciones.
- Diseño responsive para escritorio, tablet y móvil.

No sobrecargar la interfaz con animaciones, degradados excesivos o elementos decorativos.

### Página principal

Crear una página de inicio que contenga:

1. Espacio para el logotipo de IEEE y IEEE-UTN.
2. Título: **Candidaturas IEEE-UTN 2027**.
3. Subtítulo: Proceso de elección de representantes estudiantiles.
4. Descripción del proceso.
5. Botón principal: «Registrar mi candidatura».
6. Sección de requisitos generales.
7. Sección de requisitos específicos.
8. Sección de cargos disponibles.
9. Sección de documentación requerida.
10. Información de contacto.

La página pública debe permitir consultar los requisitos antes de iniciar el registro.

---

# 4. ESTRUCTURA ORGANIZATIVA Y CARGOS DISPONIBLES

La plataforma debe contemplar tres categorías de candidaturas.

## A. Rama Estudiantil IEEE-UTN

Cargos disponibles:

1. Presidente.
2. Vicepresidente.
3. Secretario.
4. Tesorero.
5. Web Master.
6. Coordinador de Membresías.

## B. Capítulos Técnicos

Capítulos disponibles:

1. Power & Energy Society (PES).
2. Engineering in Medicine and Biology Society (EMBS).
3. Communications Society (ComSoc).
4. Computer Society (CS).
5. Geoscience and Remote Sensing Society (GRSS).

Cada capítulo dispone de los siguientes cargos:

1. Presidente.
2. Vicepresidente.
3. Secretario.
4. Tesorero.
5. Web Master.

## C. Grupos de Afinidad

Grupos disponibles:

1. SIGHT.
2. Women in Engineering (WIE).

Cada grupo dispone de los siguientes cargos:

1. Presidente.
2. Vicepresidente.
3. Secretario.
4. Tesorero.
5. Web Master.

### Lógica de selección

Implementar un formulario dinámico mediante listas desplegables.

Primero, el candidato debe seleccionar el tipo de organismo:

- Rama Estudiantil.
- Capítulo Técnico.
- Grupo de Afinidad.

Dependiendo de la selección:

**Si selecciona Rama Estudiantil:**
Mostrar los seis cargos correspondientes.

**Si selecciona Capítulo Técnico:**
Mostrar una segunda lista para seleccionar PES, EMBS, ComSoc, CS o GRSS. Posteriormente, mostrar los cinco cargos disponibles.

**Si selecciona Grupo de Afinidad:**
Mostrar una segunda lista para seleccionar SIGHT o WIE. Posteriormente, mostrar los cinco cargos disponibles.

Cuando se modifique el tipo de organismo o el organismo seleccionado, limpiar automáticamente los campos dependientes.

---

# 5. FORMULARIO DE INSCRIPCIÓN

El formulario debe estar organizado en cinco pasos, con un indicador visual de progreso.

Utilizar un diseño intuitivo que permita avanzar y regresar entre las secciones sin perder la información introducida.

## PASO 1. INFORMACIÓN PERSONAL

Solicitar los siguientes datos:

- Nombres.
- Apellidos.
- Número de cédula.
- Correo electrónico institucional.
- Número de teléfono.
- Carrera universitaria.
- Semestre que cursa actualmente.

### Validaciones

- Todos los campos deben ser obligatorios.
- Validar el formato de la cédula ecuatoriana.
- Validar el formato del correo electrónico institucional.
- Validar el número telefónico.
- Validar que el semestre seleccionado sea válido.
- Evitar registros duplicados.

El correo institucional debe pertenecer al dominio @utn.edu.ec.

No utilizar únicamente validaciones visuales: implementar las mismas reglas en el servidor.

## PASO 2. VERIFICACIÓN DE REQUISITOS GENERALES

Mostrar los requisitos oficiales de postulación.

El estudiante debe declarar que cumple con cada uno de los siguientes requisitos:

**Requisito 1. Ser estudiante UTN**

Pertenecer a la Universidad Técnica del Norte y mantener su condición de estudiante.

**Requisito 2. Matrícula vigente**

Estar legalmente matriculado durante el período académico correspondiente.

**Requisito 3. Situación académica**

No tener previsto culminar la totalidad de la malla curricular durante el período académico octubre 2026 – febrero 2027.

**Requisito 4. Membresía IEEE**

Contar con una membresía IEEE activa, debidamente renovada y vigente hasta el 31 de diciembre de 2027.

**Requisito 5. Resumen de candidatura**

Presentar un documento que incluya su perfil académico, trayectoria, motivación para asumir el cargo y propuesta de trabajo.

Cada requisito debe tener una casilla de confirmación obligatoria.

Si el candidato no confirma alguno de los requisitos, no debe poder continuar con el proceso de inscripción.

### Requisito condicional para séptimo semestre

Si el estudiante seleccionó séptimo semestre en el paso anterior, mostrar adicionalmente:

«Me comprometo a garantizar mi disponibilidad y continuidad para cumplir las responsabilidades del cargo durante todo el período de gestión».

Este requisito debe incluir una casilla de aceptación y la obligación de adjuntar una carta de compromiso firmada.

La carta de compromiso debe ser obligatoria exclusivamente para estudiantes de séptimo semestre.

No solicitar este documento a estudiantes de otros semestres.

## PASO 3. INFORMACIÓN DE LA CANDIDATURA

Solicitar:

- Tipo de organismo.
- Organismo al que desea postularse.
- Cargo al que desea postularse.

Aplicar la lógica dinámica definida en el apartado 4.

Mostrar una tarjeta de resumen con:

- Categoría seleccionada.
- Nombre del organismo.
- Cargo seleccionado.

### Requisitos específicos para Presidente de la Rama Estudiantil

Esta sección debe aparecer exclusivamente cuando se cumplan simultáneamente estas condiciones:

- Tipo de organismo: Rama Estudiantil.
- Cargo: Presidente.

Mostrar los siguientes requisitos adicionales:

**Requisito específico 1. Participación en actividades IEEE**

El candidato debe confirmar que ha participado como organizador, coorganizador o colaborador en al menos una actividad o evento interno de IEEE en la Universidad Técnica del Norte.

Solicitar:

- Nombre de la actividad o evento.
- Rol desempeñado.
- Año de participación.
- Descripción breve de su participación.

**Requisito específico 2. Conocimiento organizativo**

Solicitar una declaración de que conoce la estructura organizativa de IEEE y las responsabilidades de la Rama Estudiantil.

Ambas declaraciones deben ser obligatorias para continuar.

La evidencia documental de participación en actividades IEEE deberá adjuntarse en el paso siguiente.

No mostrar estos campos a candidatos de otros cargos ni de otros organismos.

## PASO 4. CARGA DE DOCUMENTACIÓN

Crear una interfaz para adjuntar documentos PDF.

Mostrar dinámicamente los documentos requeridos según las características de cada candidato.

### Documentos obligatorios para todos los candidatos

**Documento 1. Certificado de matrícula vigente**

Acredita que el estudiante se encuentra legalmente matriculado en la Universidad Técnica del Norte.

**Documento 2. Comprobante de membresía IEEE**

Debe demostrar que la membresía se encuentra vigente hasta el 31 de diciembre de 2027.

**Documento 3. Resumen de candidatura y propuesta de trabajo**

Debe incluir:

- Perfil académico.
- Trayectoria.
- Motivación para asumir el cargo.
- Propuesta de trabajo.

### Documento condicional para estudiantes de séptimo semestre

**Documento 4. Carta de compromiso**

Debe estar firmada por el candidato y garantizar su disponibilidad y continuidad durante el período de gestión.

Solicitar exclusivamente a estudiantes de séptimo semestre.

### Documento condicional para Presidente de la Rama Estudiantil

**Documento 5. Evidencia de participación en actividades IEEE**

Debe demostrar que el candidato participó como organizador, coorganizador o colaborador en al menos una actividad o evento interno de IEEE en la UTN.

Solicitar exclusivamente a candidatos a Presidente de la Rama Estudiantil.

### Características de carga documental

- Aceptar archivos PDF.
- Establecer un límite de tamaño configurable.
- Mostrar el nombre del documento.
- Mostrar el tamaño del archivo.
- Permitir reemplazar documentos antes del envío.
- Permitir eliminar un archivo antes del envío.
- Mostrar indicadores de documentos pendientes y cargados.
- Validar los tipos MIME y extensiones en el servidor.
- No habilitar el envío si faltan documentos obligatorios.

Utilizar Supabase Storage con un bucket privado.

Los documentos deben almacenarse asociados al identificador de candidatura.

No permitir acceso público a los archivos.

El administrador podrá visualizar y descargar los documentos mediante enlaces firmados de corta duración, generados después de verificar sus permisos.

## PASO 5. RESUMEN, DECLARACIÓN Y ENVÍO

Antes de finalizar, mostrar una pantalla de resumen que incluya:

**Información personal**
- Nombre completo.
- Cédula.
- Correo.
- Carrera.
- Semestre.

**Información de candidatura**
- Categoría.
- Organismo.
- Cargo.

**Requisitos**
- Estado de cumplimiento de requisitos generales.
- Requisitos específicos aplicables.

**Documentación**
- Nombre de cada archivo adjuntado.
- Estado de carga.

Solicitar las siguientes declaraciones:

1. Declaro que la información proporcionada es verdadera y verificable.
2. Confirmo que cumplo con los requisitos establecidos para el proceso electoral.
3. Autorizo el tratamiento de mis datos personales para la gestión de este proceso, conforme a la política de privacidad correspondiente.

Incluir un enlace para consultar la política de privacidad.

El botón «Enviar candidatura» debe permanecer deshabilitado mientras falte información o documentación obligatoria.

Al enviar:

- Validar nuevamente toda la información en el servidor.
- Verificar la existencia de los documentos requeridos.
- Registrar la candidatura en PostgreSQL.
- Asociar los archivos adjuntos.
- Generar un código único de candidatura.
- Registrar la fecha y hora de envío.

Evitar que se creen registros duplicados si el usuario presiona varias veces el botón de envío.

### Pantalla de confirmación

Después de un registro exitoso, mostrar:

- Mensaje: «Tu candidatura ha sido registrada correctamente».
- Nombre del candidato.
- Organismo.
- Cargo.
- Código único de candidatura.
- Fecha y hora de registro.
- Mensaje: «Tu documentación será revisada por la comisión responsable del proceso electoral. El registro de tu candidatura no implica su aprobación».

No mostrar información sensible innecesaria.

---

# 6. PANEL ADMINISTRATIVO

Crear una interfaz administrativa independiente de la página pública.

Ruta sugerida: /admin.

El acceso debe estar protegido mediante Supabase Auth.

No permitir el registro público de cuentas administrativas.

Las cuentas deben ser creadas o autorizadas previamente por un administrador.

## 6.1. Inicio de sesión

Solicitar:

- Correo electrónico.
- Contraseña.

Incluir:

- Validación de credenciales.
- Mensajes de error.
- Cierre de sesión.
- Protección de rutas privadas.

## 6.2. Dashboard

Crear un panel de indicadores que muestre:

- Total de candidaturas registradas.
- Candidaturas de Rama Estudiantil.
- Candidaturas de capítulos técnicos.
- Candidaturas de grupos de afinidad.
- Candidaturas pendientes de revisión.
- Candidaturas en revisión.
- Candidaturas observadas.
- Candidaturas aprobadas.
- Candidaturas rechazadas.

Incluir gráficos sencillos que permitan visualizar la distribución de candidaturas por organismo y cargo.

Los indicadores deben obtenerse directamente de la base de datos.

No utilizar valores estáticos.

## 6.3. Gestión de candidaturas

Crear una tabla administrativa con las siguientes columnas:

- Código de candidatura.
- Nombre del candidato.
- Cédula.
- Correo institucional.
- Tipo de organismo.
- Organismo.
- Cargo.
- Semestre.
- Fecha de registro.
- Estado de candidatura.
- Acciones.

Implementar:

- Búsqueda por nombre.
- Búsqueda por cédula.
- Búsqueda por código.
- Filtro por tipo de organismo.
- Filtro por capítulo técnico.
- Filtro por grupo de afinidad.
- Filtro por cargo.
- Filtro por semestre.
- Filtro por estado.
- Ordenamiento por fecha.
- Paginación.

## 6.4. Detalle de candidatura

Al seleccionar una candidatura, abrir una vista detallada con:

**Información personal**
Todos los datos registrados por el estudiante.

**Información de postulación**
Organismo y cargo seleccionado.

**Requisitos generales**
Visualización de las declaraciones realizadas.

**Requisitos específicos**
Mostrar únicamente los requisitos aplicables.

**Documentación**
Lista de archivos adjuntos con opciones para:

- Visualizar.
- Descargar.
- Comprobar el documento.

**Historial administrativo**
Registrar los cambios de estado y las observaciones realizadas.

## 6.5. Gestión de estados

Implementar los siguientes estados:

1. Recibida.
2. En revisión.
3. Observada.
4. Aprobada.
5. Rechazada.

Permitir que el administrador actualice el estado de una candidatura.

Cuando se marque como observada:

- Exigir una descripción de la observación.
- Registrar la fecha.
- Registrar el administrador responsable.

Cuando se rechace:

- Exigir el motivo del rechazo.
- Registrar la fecha.
- Registrar el administrador responsable.

Cuando se apruebe:

- Registrar la fecha.
- Registrar el administrador responsable.

Mantener un historial de todos los cambios.

Una candidatura no debe aprobarse automáticamente por haber completado el formulario.

La aprobación debe depender de la revisión administrativa.

## 6.6. Exportación de candidaturas

Permitir exportar información a Excel y CSV.

Incluir:

- Código de candidatura.
- Nombres y apellidos.
- Cédula.
- Correo.
- Teléfono.
- Carrera.
- Semestre.
- Tipo de organismo.
- Organismo.
- Cargo.
- Fecha de registro.
- Estado de revisión.

Permitir aplicar filtros antes de exportar.

No incluir enlaces públicos a documentos ni información administrativa sensible en los archivos exportados.

---

# 7. REGLAS DE NEGOCIO

Implementar obligatoriamente las siguientes reglas:

1. Solo se permite registrar candidaturas de estudiantes de la Universidad Técnica del Norte.
2. Todos los candidatos deben declarar el cumplimiento de los requisitos generales.
3. La membresía IEEE debe estar vigente hasta el 31 de diciembre de 2027.
4. No se debe permitir continuar si falta alguna declaración obligatoria.
5. El certificado de matrícula es obligatorio para todos.
6. El comprobante de membresía es obligatorio para todos.
7. El resumen de candidatura es obligatorio para todos.
8. La carta de compromiso es obligatoria únicamente para estudiantes de séptimo semestre.
9. La evidencia de participación en actividades IEEE es obligatoria únicamente para candidatos a Presidente de la Rama Estudiantil.
10. Los requisitos específicos de Presidencia de Rama no deben mostrarse para otros cargos.
11. Cada estudiante podrá registrar una sola candidatura.
12. No permitir candidaturas duplicadas.
13. La revisión y aprobación de las candidaturas corresponde exclusivamente al personal administrativo autorizado.
14. Toda modificación administrativa debe quedar registrada.
15. No inventar requisitos, fechas límite ni condiciones adicionales.

La regla de una sola candidatura por estudiante debe implementarse tanto en el servidor como en la base de datos.

---

# 8. DISEÑO DE BASE DE DATOS

Utilizar PostgreSQL mediante Supabase.

Diseñar una estructura relacional y normalizada.

Crear como mínimo las siguientes tablas:

### Tabla: candidates

Almacena los datos personales del estudiante.

Campos sugeridos:

- id (UUID, PK).
- first_name.
- last_name.
- identification_number.
- institutional_email.
- phone.
- career.
- semester.
- created_at.
- updated_at.

### Tabla: candidacies

Almacena la información de la candidatura.

Campos sugeridos:

- id (UUID, PK).
- candidate_id (FK).
- organization_type.
- organization.
- position.
- status.
- unique_code.
- submitted_at.
- created_at.
- updated_at.

Establecer una restricción UNIQUE sobre candidate_id para impedir múltiples candidaturas por estudiante.

### Tabla: requirement_declarations

Almacena las declaraciones de cumplimiento.

Campos sugeridos:

- id.
- candidacy_id.
- requirement_code.
- accepted.
- accepted_at.

### Tabla: documents

Almacena los metadatos de los archivos adjuntos.

Campos sugeridos:

- id.
- candidacy_id.
- document_type.
- file_name.
- storage_path.
- mime_type.
- file_size.
- uploaded_at.

### Tabla: presidential_experience

Almacena la experiencia específica de los candidatos a Presidente de Rama.

Campos sugeridos:

- id.
- candidacy_id.
- activity_name.
- participation_role.
- participation_year.
- description.

### Tabla: review_history

Almacena el historial de revisiones administrativas.

Campos sugeridos:

- id.
- candidacy_id.
- administrator_id.
- previous_status.
- new_status.
- observation.
- created_at.

### Tabla: administrators

Almacena los perfiles y roles administrativos asociados a los usuarios de Supabase Auth.

Campos sugeridos:

- id (UUID, vinculado a auth.users).
- full_name.
- email.
- role.
- created_at.

Definir claves foráneas, índices, restricciones y relaciones correspondientes.

Los campos y tablas pueden ajustarse técnicamente siempre que se conserve la funcionalidad descrita.

---

# 9. SEGURIDAD

La seguridad es especialmente importante porque la plataforma almacenará cédulas, correos, certificados y documentos personales.

Implementar:

- Supabase Row Level Security (RLS).
- Políticas de acceso para cada tabla.
- Bucket privado para documentos.
- Validación de permisos en el servidor.
- Autenticación administrativa.
- Protección de rutas.
- Validación de entradas mediante Zod.
- Validación de archivos en backend.
- Protección contra asignación masiva de campos.
- Restricción de acceso a los documentos.
- Enlaces firmados temporales para consultar archivos.
- Manejo seguro de errores.
- Protección de variables de entorno.

Nunca exponer la clave service_role en componentes cliente.

Las claves privadas deben utilizarse exclusivamente en el servidor.

No confiar en las validaciones del navegador para autorizar operaciones.

La aplicación debe cumplir los principios de minimización, finalidad y confidencialidad de los datos personales conforme a la Ley Orgánica de Protección de Datos Personales de Ecuador.

---

# 10. ESTRUCTURA DEL PROYECTO

Organizar el código de manera modular.

Estructura sugerida:

ieee-utn-candidaturas/

- public/
  - images/
  - logos/

- src/
  - app/
    - page.tsx
    - candidatura/
      - page.tsx
    - confirmacion/
      - page.tsx
    - admin/
      - login/
      - dashboard/
      - candidaturas/
      - candidaturas/[id]/
    - api/

  - components/
    - forms/
    - layout/
    - admin/
    - dashboard/
    - ui/

  - lib/
    - supabase/
    - validations/
    - utils/

  - types/
  - config/

- supabase/
  - migrations/

- .env.local
- package.json
- tsconfig.json

Puedes modificar esta estructura si existe una alternativa más adecuada para Next.js App Router.

---

# 11. VARIABLES DE ENTORNO

Preparar un archivo .env.example con las siguientes variables:

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

Las variables privadas solo podrán utilizarse en el servidor.

Documentar cómo configurar las variables en Vercel y Supabase.

No incluir credenciales reales en el repositorio.

---

# 12. DESPLIEGUE EN VERCEL

La aplicación debe estar preparada para desplegarse desde GitHub a Vercel.

Incluir:

- Configuración compatible con Next.js.
- Configuración de variables de entorno.
- Migraciones SQL de Supabase.
- Instrucciones de creación del bucket privado.
- Instrucciones de configuración de RLS.
- Instrucciones para crear el primer administrador.
- Instrucciones de despliegue.
- Configuración de dominio personalizado si posteriormente se requiere.

No depender de almacenamiento local del servidor de Vercel para conservar archivos.

---

# 13. CRITERIOS DE ACEPTACIÓN

La aplicación se considerará funcional cuando cumpla los siguientes escenarios:

**Escenario 1. Candidato regular**

Un estudiante de sexto semestre selecciona un cargo de un capítulo técnico.

El sistema solicita los tres documentos generales y no solicita carta de compromiso ni evidencia de participación para Presidente de Rama.

**Escenario 2. Candidato de séptimo semestre**

Un estudiante de séptimo semestre selecciona un cargo de un grupo de afinidad.

El sistema solicita los tres documentos generales y la carta de compromiso.

**Escenario 3. Presidente de Rama**

Un estudiante selecciona Presidente de la Rama Estudiantil.

El sistema solicita los documentos generales, la evidencia de participación IEEE y las declaraciones específicas de Presidencia.

**Escenario 4. Presidente de Rama de séptimo semestre**

El sistema solicita los tres documentos generales, la carta de compromiso y la evidencia de participación IEEE.

**Escenario 5. Documentación incompleta**

El estudiante intenta enviar su candidatura sin adjuntar todos los documentos obligatorios.

El sistema impide el envío e indica cuáles son los documentos pendientes.

**Escenario 6. Candidatura duplicada**

Un estudiante intenta registrar una segunda candidatura.

El sistema impide el registro y muestra un mensaje indicando que ya existe una candidatura asociada a sus datos.

**Escenario 7. Revisión administrativa**

Un administrador inicia sesión, consulta una candidatura, descarga sus documentos y cambia su estado a aprobada, observada o rechazada.

El sistema registra el cambio en el historial.

**Escenario 8. Seguridad**

Un usuario no autenticado intenta acceder al panel administrativo o consultar documentos privados.

El sistema deniega el acceso.

---

# 14. INSTRUCCIONES DE DESARROLLO

Trabaja de forma ordenada y prioriza la funcionalidad.

Antes de implementar:

1. Analiza los requisitos.
2. Define la arquitectura.
3. Diseña el modelo de datos.
4. Identifica las reglas condicionales del formulario.
5. Define las políticas de seguridad.

Después desarrolla la aplicación por módulos.

Orden recomendado:

1. Inicialización del proyecto Next.js.
2. Configuración de Tailwind CSS y shadcn/ui.
3. Configuración de Supabase.
4. Creación de las migraciones SQL.
5. Implementación de la página principal.
6. Implementación del formulario de candidaturas.
7. Implementación de validaciones.
8. Implementación de carga documental.
9. Persistencia de candidaturas.
10. Implementación de autenticación administrativa.
11. Implementación del dashboard.
12. Implementación de revisión de candidaturas.
13. Implementación de exportación Excel/CSV.
14. Pruebas funcionales y de seguridad.
15. Preparación del despliegue en Vercel.

No avances a funcionalidades posteriores dejando las anteriores incompletas.

No generes botones sin funcionalidad.

No utilices información simulada cuando exista una integración real pendiente.

Si Supabase todavía no está configurado, prepara la estructura y documenta exactamente qué credenciales y configuraciones hacen falta, sin fingir que la persistencia funciona.

Al finalizar cada módulo:

- Verifica que compile.
- Corrige errores de TypeScript.
- Comprueba las validaciones.
- Comprueba la integración con Supabase.
- Comprueba el comportamiento responsive.

## RESULTADO FINAL

Entregar una aplicación web funcional, segura y preparada para producción que permita gestionar el proceso de Candidaturas IEEE-UTN 2027.

La prioridad es mantener un sistema sencillo, institucional, confiable y fácil de administrar, sin incorporar complejidad técnica innecesaria.

El producto final debe permitir que un estudiante complete su inscripción y adjunte sus documentos, mientras que la comisión electoral pueda administrar y revisar todas las candidaturas desde un panel privado.