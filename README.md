# Candidaturas IEEE-UTN 2027

Plataforma web full-stack para gestionar la inscripción, recepción, validación y revisión de candidaturas a los cargos directivos de la Rama Estudiantil IEEE de la Universidad Técnica del Norte (IEEE-UTN), período de gestión 2027.

## Stack tecnológico

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, componentes shadcn/ui (Radix UI), Lucide React
- **Backend:** Next.js Server Actions y Route Handlers, Zod, React Hook Form
- **Base de datos y servicios:** Supabase PostgreSQL, Supabase Auth, Supabase Storage (bucket privado), `@supabase/ssr`, `@supabase/supabase-js`
- **Utilidades:** Sonner, SheetJS (`xlsx`), `date-fns`
- **Despliegue:** GitHub + Vercel + Supabase

## Estructura principal

```text
├── public/logos/                         # Logotipos institucionales (reemplazables por los oficiales)
├── supabase/migrations/
│   └── 0001_initial_schema.sql           # Esquema, restricciones UNIQUE, RPCs, RLS y bucket privado
├── src/
│   ├── app/
│   │   ├── page.tsx                      # Página pública informativa
│   │   ├── candidatura/page.tsx          # Formulario de inscripción en 5 pasos
│   │   ├── confirmacion/page.tsx         # Comprobante con código único
│   │   ├── privacidad/page.tsx           # Política de privacidad (LOPDP Ecuador)
│   │   ├── admin/
│   │   │   ├── login/page.tsx            # Inicio de sesión administrativo
│   │   │   ├── dashboard/page.tsx        # KPIs y gráficos desde PostgreSQL
│   │   │   ├── candidaturas/page.tsx     # Tabla con búsqueda, filtros, paginación y exportación
│   │   │   └── candidaturas/[id]/page.tsx# Detalle, documentos firmados, estados e historial
│   │   └── api/
│   │       ├── candidaturas/             # check-duplicate, prepare (signed upload URLs), finalize
│   │       └── admin/                    # documents/[documentId] (signed URL), export (xlsx/csv)
│   ├── components/                       # UI primitives, forms, layout, admin, dashboard
│   ├── config/candidacy.ts               # Estructura organizativa, requisitos, documentos y estados
│   ├── lib/                              # supabase, auth, admin queries, validations, utils
│   └── types/                            # Tipos TypeScript del dominio
├── docs/DEPLOYMENT.md                    # Guía detallada de Supabase y Vercel
└── .env.example                          # Plantilla de variables de entorno
```

## Inicio rápido en local

1. Instalar dependencias:
   ```bash
   pnpm install
   ```
2. Copiar `.env.example` a `.env.local` y completar las credenciales de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   ```
3. Ejecutar la migración SQL [`supabase/migrations/0001_initial_schema.sql`](./supabase/migrations/0001_initial_schema.sql) en Supabase (ver [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)).
4. Ejecutar el servidor de desarrollo:
   ```bash
   pnpm dev
   ```

## Comandos disponibles

- `pnpm dev`: inicia el entorno de desarrollo
- `pnpm build`: compila la aplicación para producción
- `pnpm start`: inicia la build de producción
- `pnpm typecheck`: ejecuta verificación estricta de TypeScript
- `pnpm lint`: ejecuta ESLint

## Configuración y despliegue

Consulta [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) para las instrucciones paso a paso de:

- Creación del proyecto en Supabase y ejecución de migraciones
- Verificación del bucket privado `candidacy-documents` y políticas RLS
- Creación del primer administrador autorizado
- Configuración de variables de entorno y despliegue en Vercel
- Configuración opcional de dominio personalizado
