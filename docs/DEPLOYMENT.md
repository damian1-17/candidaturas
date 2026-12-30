# Guía de Configuración y Despliegue — Candidaturas IEEE-UTN 2027

## 1. Crear el proyecto en Supabase

1. Ingresa a [Supabase](https://supabase.com/) y crea un nuevo proyecto.
2. Guarda la contraseña de la base de datos en un lugar seguro.
3. En **Settings → API**, copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` (solo servidor; nunca exponer al cliente)

## 2. Ejecutar la migración SQL

1. En el panel de Supabase, abre **SQL Editor → New query**.
2. Pega y ejecuta primero el contenido de [`supabase/migrations/0001_initial_schema.sql`](../supabase/migrations/0001_initial_schema.sql).
3. Luego ejecuta [`supabase/migrations/0002_candidate_photos.sql`](../supabase/migrations/0002_candidate_photos.sql) para agregar `photo_path`, actualizar `submit_candidacy(...)` y crear el bucket privado `candidate-photos`.
4. Por último ejecuta [`supabase/migrations/0003_candidacy_deletion_audit.sql`](../supabase/migrations/0003_candidacy_deletion_audit.sql) para habilitar la tabla inmutable `deletion_audit_log`, la política `DELETE` exclusiva de `super_admin` y la RPC `delete_candidacy_with_audit(...)`.
5. Ejecuta [`supabase/migrations/0004_candidacy_period.sql`](../supabase/migrations/0004_candidacy_period.sql) para crear la configuración singleton `candidacy_period`, el historial `candidacy_period_audit_log` y las RPCs de control de apertura/cierre. Luego configura las fechas oficiales desde `/admin/periodo` con una cuenta `super_admin`.
6. Ejecuta [`supabase/migrations/0005_rama_specific_requirements.sql`](../supabase/migrations/0005_rama_specific_requirements.sql) para generalizar los tres requisitos específicos y la evidencia de participación IEEE a todos los cargos de la Rama Estudiantil (sin alterar Capítulos Técnicos ni Grupos de Afinidad).
7. Ejecuta [`supabase/migrations/0006_additional_requirements.sql`](../supabase/migrations/0006_additional_requirements.sql) para agregar `ieee_membership_start_date` en `public.candidates`, crear `public.candidacy_experiences` y validar antigüedad mínima IEEE (12 meses Rama / 6 meses Capítulos y Grupos) y experiencias adicionales en `submit_candidacy(...)`.

Esta migración crea automáticamente:

- Tablas normalizadas: `administrators`, `candidates`, `candidacies`, `requirement_declarations`, `documents`, `presidential_experience`, `review_history`.
- Restricciones `UNIQUE` para impedir múltiples candidaturas por estudiante (`candidates.identification_number`, `candidates.institutional_email`, `candidacies.candidate_id`).
- Secuencia y generador de código único `IEEE-UTN-2027-XXXX`.
- Función RPC transaccional `submit_candidacy(...)` (exclusiva de `service_role`).
- Función RPC auditable `update_candidacy_status(...)` (exclusiva de administradores activos).
- Políticas **Row Level Security (RLS)** en todas las tablas (sin acceso público ni anónimo).
- Bucket privado de Storage `candidacy-documents` (`public = false`, solo `application/pdf`, límite de 5 MB) y política de lectura exclusiva para administradores.

## 3. Verificar los buckets privados en Supabase Storage

1. Ve a **Storage → Buckets**.
2. Confirma que existen ambos buckets marcados como **Private** (no públicos):
   - **`candidacy-documents`** (solo `application/pdf`).
   - **`candidate-photos`** (solo `image/jpeg`, `image/png`, `image/webp`, límite de 5 MB).
3. Si deseas cambiar el tamaño máximo permitido por archivo PDF:
   - Actualiza `file_size_limit` del bucket `candidacy-documents` en Supabase Storage.
   - Actualiza las variables `MAX_DOCUMENT_SIZE_BYTES` y `NEXT_PUBLIC_MAX_DOCUMENT_SIZE_MB` en `.env.local` y Vercel.

> Nota de seguridad: el formulario usa URLs firmadas de un solo uso generadas desde el servidor con `service_role`, por lo que los estudiantes no tienen acceso directo ni permisos de lectura/listado en ninguno de los buckets. El panel administrativo visualiza y descarga archivos y fotografías únicamente mediante enlaces firmados temporales de 120 segundos.

## 4. Deshabilitar registro público y crear el primer administrador

1. En **Authentication → Providers → Email**, asegúrate de deshabilitar el registro público si corresponde (el panel administrativo tampoco ofrece pantalla de registro y valida contra la tabla `public.administrators`).
2. Ve a **Authentication → Users → Add user → Create new user**.
3. Ingresa el correo y contraseña del primer administrador y marca **Auto Confirm User**.
4. Copia el **User UID** generado.
5. En **SQL Editor**, inserta su perfil autorizado en `public.administrators`:

```sql
insert into public.administrators (id, full_name, email, role, active)
values (
  'REEMPLAZAR-CON-EL-USER-UID',
  'Comisión Electoral IEEE-UTN',
  'correo-admin@utn.edu.ec',
  'super_admin',
  true
);
```

Para agregar más revisores de la comisión, repite los pasos 2–5 usando `role = 'revisor'` o `'admin'`.

## 5. Variables de entorno

Copia `.env.example` a `.env.local` en desarrollo o configúralas en **Vercel → Project Settings → Environment Variables**:

| Variable | Visibilidad | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública | Clave anónima de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Solo servidor** | Clave `service_role` para carga firmada e inserción transaccional |
| `MAX_DOCUMENT_SIZE_BYTES` | Solo servidor (opcional) | Límite máximo por PDF en bytes (defecto: `5242880`) |
| `NEXT_PUBLIC_MAX_DOCUMENT_SIZE_MB` | Pública (opcional) | Límite mostrado en el formulario (defecto: `5`) |
| `UPLOAD_TOKEN_SECRET` | Solo servidor (opcional) | Secreto HMAC de al menos 16 caracteres (`openssl rand -hex 32`) |

## 6. Despliegue en Vercel desde GitHub

1. Sube este proyecto a un repositorio en GitHub (verifica que `.env.local` **no** sea incluido; ya está en `.gitignore`).
2. Ingresa a [Vercel](https://vercel.com/) → **Add New → Project** e importa el repositorio.
3. Framework preset: **Next.js** (detectado automáticamente).
4. En **Environment Variables**, agrega las variables de la sección 5 para **Production** (y **Preview** si aplica).
5. Haz clic en **Deploy**.

## 7. Configurar dominio personalizado (opcional)

1. En Vercel, abre **Project Settings → Domains**.
2. Agrega tu dominio o subdominio (por ejemplo `candidaturas.ieee-utn.edu.ec`).
3. Configura el registro DNS (`CNAME` o `A`) indicado por Vercel en tu proveedor de DNS.
4. En Supabase, actualiza **Authentication → URL Configuration → Site URL** con la URL final de producción.

## 8. Reemplazar logotipos institucionales

Los archivos actuales en `public/logos/` son marcadores visuales limpios:

- `public/logos/ieee-logo-placeholder.svg`
- `public/logos/ieee-utn-logo-placeholder.svg`

Puedes reemplazarlos manteniendo el mismo nombre de archivo o actualizar las referencias en `src/components/layout/site-header.tsx`, `src/app/page.tsx`, `src/app/admin/login/page.tsx` y `src/components/admin/admin-shell.tsx`.
