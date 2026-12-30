-- ============================================================================
-- Plataforma de Candidaturas IEEE-UTN 2027
-- Migración inicial: Esquema relacional, restricciones, funciones RPC, RLS
-- y bucket privado de Storage.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. FUNCIÓN UTILITARIA PARA updated_at
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. TABLA: administrators
-- Perfiles y roles administrativos vinculados a auth.users
-- ----------------------------------------------------------------------------
create table if not exists public.administrators (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null unique check (email = lower(trim(email))),
  role text not null default 'revisor' check (role in ('super_admin', 'admin', 'revisor')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_administrators_updated_at on public.administrators;
create trigger trg_administrators_updated_at
  before update on public.administrators
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. FUNCIÓN HELPER: is_admin()
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.administrators a
    where a.id = auth.uid()
      and a.active = true
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. TABLA: candidates
-- Datos personales de los estudiantes postulantes
-- ----------------------------------------------------------------------------
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(trim(first_name)) >= 2),
  last_name text not null check (char_length(trim(last_name)) >= 2),
  identification_number text not null unique check (identification_number ~ '^[0-9]{10}$'),
  institutional_email text not null unique check (
    institutional_email = lower(trim(institutional_email))
    and institutional_email ~ '^[a-z0-9._%+-]+@utn\.edu\.ec$'
  ),
  phone text not null check (char_length(trim(phone)) between 7 and 20),
  career text not null check (char_length(trim(career)) >= 3),
  semester smallint not null check (semester between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_candidates_identification on public.candidates (identification_number);
create index if not exists idx_candidates_email on public.candidates (institutional_email);
create index if not exists idx_candidates_semester on public.candidates (semester);

drop trigger if exists trg_candidates_updated_at on public.candidates;
create trigger trg_candidates_updated_at
  before update on public.candidates
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 5. TABLA: candidacies
-- Información de cada candidatura (1 por estudiante mediante UNIQUE candidate_id)
-- ----------------------------------------------------------------------------
create table if not exists public.candidacies (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null unique references public.candidates(id) on delete cascade,
  organization_type text not null check (
    organization_type in ('rama_estudiantil', 'capitulo_tecnico', 'grupo_afinidad')
  ),
  organization text not null,
  position text not null,
  status text not null default 'recibida' check (
    status in ('recibida', 'en_revision', 'observada', 'aprobada', 'rechazada')
  ),
  unique_code text not null unique,
  idempotency_key text unique,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_organization_matches_type check (
    (
      organization_type = 'rama_estudiantil'
      and organization = 'Rama Estudiantil IEEE-UTN'
      and position in (
        'Presidente',
        'Vicepresidente',
        'Secretario',
        'Tesorero',
        'Web Master',
        'Coordinador de Membresías'
      )
    )
    or (
      organization_type = 'capitulo_tecnico'
      and organization in ('PES', 'EMBS', 'ComSoc', 'CS', 'GRSS')
      and position in (
        'Presidente',
        'Vicepresidente',
        'Secretario',
        'Tesorero',
        'Web Master'
      )
    )
    or (
      organization_type = 'grupo_afinidad'
      and organization in ('SIGHT', 'WIE')
      and position in (
        'Presidente',
        'Vicepresidente',
        'Secretario',
        'Tesorero',
        'Web Master'
      )
    )
  )
);

create index if not exists idx_candidacies_status on public.candidacies (status);
create index if not exists idx_candidacies_org_type on public.candidacies (organization_type);
create index if not exists idx_candidacies_organization on public.candidacies (organization);
create index if not exists idx_candidacies_position on public.candidacies (position);
create index if not exists idx_candidacies_submitted_at on public.candidacies (submitted_at desc);
create index if not exists idx_candidacies_unique_code on public.candidacies (unique_code);

drop trigger if exists trg_candidacies_updated_at on public.candidacies;
create trigger trg_candidacies_updated_at
  before update on public.candidacies
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 6. TABLA: requirement_declarations
-- Declaraciones de cumplimiento de requisitos generales, condicionales y finales
-- ----------------------------------------------------------------------------
create table if not exists public.requirement_declarations (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null references public.candidacies(id) on delete cascade,
  requirement_code text not null check (
    requirement_code in (
      'req_utn_student',
      'req_active_enrollment',
      'req_academic_status',
      'req_ieee_membership',
      'req_candidacy_summary',
      'req_seventh_semester_commitment',
      'req_presidential_activity',
      'req_presidential_org_knowledge',
      'decl_truthful_info',
      'decl_meets_requirements',
      'decl_data_privacy'
    )
  ),
  accepted boolean not null,
  accepted_at timestamptz not null default now(),
  unique (candidacy_id, requirement_code)
);

create index if not exists idx_req_decl_candidacy on public.requirement_declarations (candidacy_id);

-- ----------------------------------------------------------------------------
-- 7. TABLA: documents
-- Metadatos de archivos PDF almacenados en bucket privado de Supabase Storage
-- ----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null references public.candidacies(id) on delete cascade,
  document_type text not null check (
    document_type in (
      'matricula_certificate',
      'ieee_membership',
      'candidacy_summary',
      'commitment_letter',
      'ieee_participation_evidence'
    )
  ),
  file_name text not null check (char_length(trim(file_name)) >= 1),
  storage_path text not null unique,
  mime_type text not null check (mime_type = 'application/pdf'),
  file_size bigint not null check (file_size > 0),
  verified boolean not null default false,
  verified_at timestamptz,
  verified_by uuid references public.administrators(id) on delete set null,
  uploaded_at timestamptz not null default now(),
  unique (candidacy_id, document_type)
);

create index if not exists idx_documents_candidacy on public.documents (candidacy_id);

-- ----------------------------------------------------------------------------
-- 8. TABLA: presidential_experience
-- Experiencia específica exclusiva para candidatos a Presidente de la Rama
-- ----------------------------------------------------------------------------
create table if not exists public.presidential_experience (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null unique references public.candidacies(id) on delete cascade,
  activity_name text not null check (char_length(trim(activity_name)) >= 3),
  participation_role text not null check (char_length(trim(participation_role)) >= 2),
  participation_year smallint not null check (participation_year between 2015 and 2027),
  description text not null check (char_length(trim(description)) >= 10),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. TABLA: review_history
-- Historial auditable de cambios de estado y observaciones administrativas
-- ----------------------------------------------------------------------------
create table if not exists public.review_history (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null references public.candidacies(id) on delete cascade,
  administrator_id uuid references public.administrators(id) on delete set null,
  previous_status text check (
    previous_status in ('recibida', 'en_revision', 'observada', 'aprobada', 'rechazada')
  ),
  new_status text not null check (
    new_status in ('recibida', 'en_revision', 'observada', 'aprobada', 'rechazada')
  ),
  observation text,
  created_at timestamptz not null default now(),

  constraint chk_observation_required check (
    (new_status not in ('observada', 'rechazada'))
    or (observation is not null and char_length(trim(observation)) >= 5)
  )
);

create index if not exists idx_review_history_candidacy on public.review_history (candidacy_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 10. SECUENCIA PARA CÓDIGO ÚNICO DE CANDIDATURA
-- Formato: IEEE-UTN-2027-0001
-- ----------------------------------------------------------------------------
create sequence if not exists public.candidacy_code_seq start with 1 increment by 1;

create or replace function public.generate_candidacy_code()
returns text
language sql
volatile
security definer
set search_path = public
as $$
  select 'IEEE-UTN-2027-' || lpad(nextval('public.candidacy_code_seq')::text, 4, '0');
$$;

-- ----------------------------------------------------------------------------
-- 11. RPC ATÓMICA: submit_candidacy
-- Inserta estudiante, candidatura, declaraciones, experiencia y documentos
-- dentro de una sola transacción. Ejecutable únicamente por service_role.
-- ----------------------------------------------------------------------------
create or replace function public.submit_candidacy(
  p_candidacy_id uuid,
  p_idempotency_key text,
  p_candidate jsonb,
  p_candidacy jsonb,
  p_declarations jsonb,
  p_documents jsonb,
  p_presidential_experience jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing record;
  v_candidate_id uuid;
  v_unique_code text;
  v_submitted_at timestamptz;
  v_org_type text;
  v_org text;
  v_position text;
  v_semester smallint;
  v_decl jsonb;
  v_doc jsonb;
  v_full_name text;
begin
  -- Idempotencia: si ya se envió con esta llave, devolver confirmación existente
  if p_idempotency_key is not null and char_length(trim(p_idempotency_key)) > 0 then
    select
      c.id,
      c.unique_code,
      c.organization,
      c.position,
      c.submitted_at,
      cand.first_name,
      cand.last_name
    into v_existing
    from public.candidacies c
    join public.candidates cand on cand.id = c.candidate_id
    where c.idempotency_key = p_idempotency_key;

    if found then
      return jsonb_build_object(
        'candidacyId', v_existing.id,
        'uniqueCode', v_existing.unique_code,
        'candidateName', v_existing.first_name || ' ' || v_existing.last_name,
        'organization', v_existing.organization,
        'position', v_existing.position,
        'submittedAt', v_existing.submitted_at,
        'duplicateRequest', true
      );
    end if;
  end if;

  v_semester := (p_candidate->>'semester')::smallint;
  v_org_type := p_candidacy->>'organization_type';
  v_org := p_candidacy->>'organization';
  v_position := p_candidacy->>'position';
  v_unique_code := public.generate_candidacy_code();
  v_submitted_at := now();

  -- 1) Insertar estudiante (UNIQUE en cédula y correo institucional)
  insert into public.candidates (
    first_name,
    last_name,
    identification_number,
    institutional_email,
    phone,
    career,
    semester
  )
  values (
    trim(p_candidate->>'first_name'),
    trim(p_candidate->>'last_name'),
    trim(p_candidate->>'identification_number'),
    lower(trim(p_candidate->>'institutional_email')),
    trim(p_candidate->>'phone'),
    trim(p_candidate->>'career'),
    v_semester
  )
  returning id, (first_name || ' ' || last_name) into v_candidate_id, v_full_name;

  -- 2) Insertar candidatura (UNIQUE en candidate_id)
  insert into public.candidacies (
    id,
    candidate_id,
    organization_type,
    organization,
    position,
    status,
    unique_code,
    idempotency_key,
    submitted_at
  )
  values (
    p_candidacy_id,
    v_candidate_id,
    v_org_type,
    v_org,
    v_position,
    'recibida',
    v_unique_code,
    nullif(trim(coalesce(p_idempotency_key, '')), ''),
    v_submitted_at
  );

  -- 3) Insertar declaraciones
  for v_decl in select * from jsonb_array_elements(p_declarations)
  loop
    insert into public.requirement_declarations (
      candidacy_id,
      requirement_code,
      accepted,
      accepted_at
    )
    values (
      p_candidacy_id,
      v_decl->>'requirement_code',
      (v_decl->>'accepted')::boolean,
      v_submitted_at
    );
  end loop;

  -- 4) Insertar documentos
  for v_doc in select * from jsonb_array_elements(p_documents)
  loop
    insert into public.documents (
      candidacy_id,
      document_type,
      file_name,
      storage_path,
      mime_type,
      file_size,
      uploaded_at
    )
    values (
      p_candidacy_id,
      v_doc->>'document_type',
      v_doc->>'file_name',
      v_doc->>'storage_path',
      v_doc->>'mime_type',
      (v_doc->>'file_size')::bigint,
      v_submitted_at
    );
  end loop;

  -- 5) Experiencia presidencial (solo Rama Estudiantil + Presidente)
  if v_org_type = 'rama_estudiantil' and v_position = 'Presidente' then
    if p_presidential_experience is null then
      raise exception 'Se requiere experiencia presidencial para este cargo';
    end if;

    insert into public.presidential_experience (
      candidacy_id,
      activity_name,
      participation_role,
      participation_year,
      description
    )
    values (
      p_candidacy_id,
      trim(p_presidential_experience->>'activity_name'),
      trim(p_presidential_experience->>'participation_role'),
      (p_presidential_experience->>'participation_year')::smallint,
      trim(p_presidential_experience->>'description')
    );
  end if;

  -- 6) Registro inicial en historial
  insert into public.review_history (
    candidacy_id,
    administrator_id,
    previous_status,
    new_status,
    observation,
    created_at
  )
  values (
    p_candidacy_id,
    null,
    null,
    'recibida',
    'Candidatura registrada por el estudiante mediante el portal oficial.',
    v_submitted_at
  );

  return jsonb_build_object(
    'candidacyId', p_candidacy_id,
    'uniqueCode', v_unique_code,
    'candidateName', v_full_name,
    'organization', v_org,
    'position', v_position,
    'submittedAt', v_submitted_at,
    'duplicateRequest', false
  );
end;
$$;

revoke all on function public.submit_candidacy(uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.submit_candidacy(uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb) to service_role;

-- ----------------------------------------------------------------------------
-- 12. RPC ATÓMICA: update_candidacy_status
-- Actualiza el estado de una candidatura y registra la auditoría en review_history.
-- Ejecutable únicamente por administradores activos autenticados.
-- ----------------------------------------------------------------------------
create or replace function public.update_candidacy_status(
  p_candidacy_id uuid,
  p_new_status text,
  p_observation text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_prev_status text;
  v_clean_obs text := nullif(trim(coalesce(p_observation, '')), '');
  v_updated_at timestamptz := now();
begin
  if not public.is_admin() then
    raise exception 'No autorizado para actualizar candidaturas' using errcode = '42501';
  end if;

  if p_new_status not in ('recibida', 'en_revision', 'observada', 'aprobada', 'rechazada') then
    raise exception 'Estado de candidatura inválido';
  end if;

  if p_new_status in ('observada', 'rechazada') and (v_clean_obs is null or char_length(v_clean_obs) < 5) then
    raise exception 'Debe proporcionar una observación o motivo de al menos 5 caracteres';
  end if;

  select status into v_prev_status
  from public.candidacies
  where id = p_candidacy_id
  for update;

  if not found then
    raise exception 'Candidatura no encontrada';
  end if;

  update public.candidacies
  set status = p_new_status,
      updated_at = v_updated_at
  where id = p_candidacy_id;

  insert into public.review_history (
    candidacy_id,
    administrator_id,
    previous_status,
    new_status,
    observation,
    created_at
  )
  values (
    p_candidacy_id,
    v_admin_id,
    v_prev_status,
    p_new_status,
    v_clean_obs,
    v_updated_at
  );

  return jsonb_build_object(
    'candidacyId', p_candidacy_id,
    'previousStatus', v_prev_status,
    'newStatus', p_new_status,
    'observation', v_clean_obs,
    'updatedAt', v_updated_at
  );
end;
$$;

revoke all on function public.update_candidacy_status(uuid, text, text) from public, anon;
grant execute on function public.update_candidacy_status(uuid, text, text) to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 13. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.administrators enable row level security;
alter table public.candidates enable row level security;
alter table public.candidacies enable row level security;
alter table public.requirement_declarations enable row level security;
alter table public.documents enable row level security;
alter table public.presidential_experience enable row level security;
alter table public.review_history enable row level security;

-- administrators
drop policy if exists "admins_select_own_or_admin" on public.administrators;
create policy "admins_select_own_or_admin"
  on public.administrators for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- candidates
drop policy if exists "admins_select_candidates" on public.candidates;
create policy "admins_select_candidates"
  on public.candidates for select
  to authenticated
  using (public.is_admin());

-- candidacies
drop policy if exists "admins_select_candidacies" on public.candidacies;
create policy "admins_select_candidacies"
  on public.candidacies for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins_update_candidacies" on public.candidacies;
create policy "admins_update_candidacies"
  on public.candidacies for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- requirement_declarations
drop policy if exists "admins_select_declarations" on public.requirement_declarations;
create policy "admins_select_declarations"
  on public.requirement_declarations for select
  to authenticated
  using (public.is_admin());

-- documents
drop policy if exists "admins_select_documents" on public.documents;
create policy "admins_select_documents"
  on public.documents for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins_update_documents" on public.documents;
create policy "admins_update_documents"
  on public.documents for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- presidential_experience
drop policy if exists "admins_select_presidential_experience" on public.presidential_experience;
create policy "admins_select_presidential_experience"
  on public.presidential_experience for select
  to authenticated
  using (public.is_admin());

-- review_history
drop policy if exists "admins_select_review_history" on public.review_history;
create policy "admins_select_review_history"
  on public.review_history for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins_insert_review_history" on public.review_history;
create policy "admins_insert_review_history"
  on public.review_history for insert
  to authenticated
  with check (public.is_admin() and administrator_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 14. SUPABASE STORAGE: BUCKET PRIVADO PARA DOCUMENTOS PDF
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidacy-documents',
  'candidacy-documents',
  false,
  5242880,
  array['application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins_read_candidacy_documents" on storage.objects;
create policy "admins_read_candidacy_documents"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'candidacy-documents'
    and public.is_admin()
  );

-- Nota: No se crean políticas de INSERT/UPDATE/DELETE para anon ni authenticated.
-- Todas las cargas se efectúan mediante URLs firmadas de un solo uso generadas
-- en el servidor con service_role tras validar los datos y reglas de negocio.
