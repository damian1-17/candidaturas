-- ============================================================================
-- Plataforma de Candidaturas IEEE-UTN 2027
-- Migración 0006: Requisitos adicionales según organismo y cargo
--   - Fecha de inicio de membresía IEEE en public.candidates
--   - Tabla normalizada public.candidacy_experiences
--   - Actualización no destructiva de submit_candidacy con validación de antigüedad
-- ============================================================================

-- 1. Columna para fecha de inicio de pertenencia a IEEE (nullable para registros previos)
alter table public.candidates
  add column if not exists ieee_membership_start_date date;

-- 2. Tabla normalizada para almacenar experiencias adicionales según organismo/cargo:
--    - 'leadership_organization'      -> Rama Estudiantil (6 cargos)
--    - 'institutional_participation'  -> Presidente de Capítulo Técnico o Grupo de Afinidad
--    - 'institutional_representation' -> Presidente de Capítulo Técnico o Grupo de Afinidad
create table if not exists public.candidacy_experiences (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null references public.candidacies(id) on delete cascade,
  experience_type text not null check (
    experience_type in (
      'leadership_organization',
      'institutional_participation',
      'institutional_representation'
    )
  ),
  title text not null check (char_length(trim(title)) >= 3),
  organization_name text,
  role_type text check (
    role_type is null
    or role_type in (
      'lider',
      'organizador',
      'coorganizador',
      'asistente',
      'apoyo_logistico'
    )
  ),
  period_text text not null check (char_length(trim(period_text)) >= 4),
  description text not null check (char_length(trim(description)) >= 10),
  created_at timestamptz not null default now(),

  constraint chk_exp_leadership_fields check (
    experience_type <> 'leadership_organization'
    or (
      organization_name is not null
      and char_length(trim(organization_name)) >= 2
      and role_type in ('lider', 'organizador', 'coorganizador')
    )
  ),
  constraint chk_exp_participation_fields check (
    experience_type <> 'institutional_participation'
    or (role_type in ('asistente', 'apoyo_logistico'))
  ),
  constraint chk_exp_representation_fields check (
    experience_type <> 'institutional_representation'
    or (
      organization_name is not null
      and char_length(trim(organization_name)) >= 2
    )
  )
);

create index if not exists idx_candidacy_experiences_candidacy
  on public.candidacy_experiences (candidacy_id);
create index if not exists idx_candidacy_experiences_type
  on public.candidacy_experiences (experience_type);

alter table public.candidacy_experiences enable row level security;

drop policy if exists "admins_select_candidacy_experiences" on public.candidacy_experiences;
create policy "admins_select_candidacy_experiences"
  on public.candidacy_experiences for select
  to authenticated
  using (public.is_admin());

-- Nota: No se permiten INSERT/UPDATE/DELETE directos desde anon ni authenticated.
-- Los registros se insertan atómicamente mediante submit_candidacy (service_role).

-- 3. Reemplazar RPC submit_candidacy preservando todas las reglas previas
--    e incorporando antigüedad mínima IEEE y experiencias adicionales.
drop function if exists public.submit_candidacy(uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb);

create or replace function public.submit_candidacy(
  p_candidacy_id uuid,
  p_idempotency_key text,
  p_candidate jsonb,
  p_candidacy jsonb,
  p_declarations jsonb,
  p_documents jsonb,
  p_presidential_experience jsonb default null,
  p_experiences jsonb default '[]'::jsonb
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
  v_today_ec date;
  v_org_type text;
  v_org text;
  v_position text;
  v_semester smallint;
  v_photo_path text;
  v_membership_start date;
  v_tenure_months integer;
  v_required_months integer;
  v_decl jsonb;
  v_doc jsonb;
  v_exp jsonb;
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
  v_photo_path := nullif(trim(coalesce(p_candidate->>'photo_path', '')), '');
  v_org_type := p_candidacy->>'organization_type';
  v_org := p_candidacy->>'organization';
  v_position := p_candidacy->>'position';
  v_unique_code := public.generate_candidacy_code();
  v_submitted_at := now();
  v_today_ec := (v_submitted_at at time zone 'America/Guayaquil')::date;

  if v_photo_path is null then
    raise exception 'La fotografía del postulante es obligatoria';
  end if;

  -- Validar fecha de inicio de membresía IEEE y antigüedad mínima
  if nullif(trim(coalesce(p_candidate->>'ieee_membership_start_date', '')), '') is null then
    raise exception 'La fecha de inicio de la membresía IEEE es obligatoria';
  end if;

  v_membership_start := (p_candidate->>'ieee_membership_start_date')::date;
  if v_membership_start > v_today_ec then
    raise exception 'La fecha de inicio de la membresía IEEE no puede ser futura';
  end if;

  v_tenure_months :=
    (extract(year from age(v_today_ec, v_membership_start))::int * 12)
    + extract(month from age(v_today_ec, v_membership_start))::int;

  if v_org_type = 'rama_estudiantil' then
    v_required_months := 12;
  else
    v_required_months := 6;
  end if;

  if v_tenure_months < v_required_months then
    raise exception 'La antigüedad mínima requerida en IEEE es de % meses (registrada: % meses)',
      v_required_months, v_tenure_months;
  end if;

  -- Validar carta de compromiso para séptimo semestre (sin cambios)
  if v_semester = 7 then
    if not exists (
      select 1 from jsonb_array_elements(p_documents) d
      where d->>'document_type' = 'commitment_letter'
    ) then
      raise exception 'La carta de compromiso es obligatoria para estudiantes de séptimo semestre';
    end if;
  end if;

  -- Validar requisitos específicos y adicionales para TODOS los cargos de Rama Estudiantil
  if v_org_type = 'rama_estudiantil' then
    if p_presidential_experience is null then
      raise exception 'Se requieren los datos de participación en actividades IEEE para todos los cargos de la Rama Estudiantil';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(p_declarations) d
      where d->>'requirement_code' = 'req_presidential_activity'
        and (d->>'accepted')::boolean = true
    ) then
      raise exception 'Debe confirmar su participación en actividades IEEE';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(p_declarations) d
      where d->>'requirement_code' = 'req_presidential_org_knowledge'
        and (d->>'accepted')::boolean = true
    ) then
      raise exception 'Debe aceptar la declaración de conocimiento organizativo de IEEE';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(p_declarations) d
      where d->>'requirement_code' = 'req_utn_general_organ_knowledge'
        and (d->>'accepted')::boolean = true
    ) then
      raise exception 'Debe aceptar la declaración de conocimiento del órgano general de la UTN y su gestión documental';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(p_documents) d
      where d->>'document_type' = 'ieee_participation_evidence'
    ) then
      raise exception 'La evidencia de participación en actividades IEEE es obligatoria para todos los cargos de la Rama Estudiantil';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(coalesce(p_experiences, '[]'::jsonb)) e
      where e->>'experience_type' = 'leadership_organization'
    ) then
      raise exception 'Debe registrar al menos una experiencia en liderazgo y organización para postularse a la Rama Estudiantil';
    end if;
  end if;

  -- Validar requisitos adicionales exclusivos para Presidencias de Capítulos Técnicos y Grupos de Afinidad
  if v_org_type in ('capitulo_tecnico', 'grupo_afinidad') and v_position = 'Presidente' then
    if not exists (
      select 1 from jsonb_array_elements(coalesce(p_experiences, '[]'::jsonb)) e
      where e->>'experience_type' = 'institutional_participation'
    ) then
      raise exception 'Debe registrar participación institucional en eventos internos de IEEE-UTN para postularse a Presidencia';
    end if;

    if not exists (
      select 1 from jsonb_array_elements(coalesce(p_experiences, '[]'::jsonb)) e
      where e->>'experience_type' = 'institutional_representation'
    ) then
      raise exception 'Debe registrar experiencia y representación institucional dentro de IEEE para postularse a Presidencia';
    end if;
  end if;

  -- 1) Insertar estudiante
  insert into public.candidates (
    first_name,
    last_name,
    identification_number,
    institutional_email,
    phone,
    career,
    semester,
    photo_path,
    ieee_membership_start_date
  )
  values (
    trim(p_candidate->>'first_name'),
    trim(p_candidate->>'last_name'),
    trim(p_candidate->>'identification_number'),
    lower(trim(p_candidate->>'institutional_email')),
    trim(p_candidate->>'phone'),
    trim(p_candidate->>'career'),
    v_semester,
    v_photo_path,
    v_membership_start
  )
  returning id, (first_name || ' ' || last_name) into v_candidate_id, v_full_name;

  -- 2) Insertar candidatura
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

  -- 5) Participación en actividades IEEE (todos los cargos de Rama Estudiantil)
  if v_org_type = 'rama_estudiantil' then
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

  -- 6) Experiencias adicionales normalizadas (liderazgo, participación, representación)
  for v_exp in select * from jsonb_array_elements(coalesce(p_experiences, '[]'::jsonb))
  loop
    insert into public.candidacy_experiences (
      candidacy_id,
      experience_type,
      title,
      organization_name,
      role_type,
      period_text,
      description,
      created_at
    )
    values (
      p_candidacy_id,
      v_exp->>'experience_type',
      trim(v_exp->>'title'),
      nullif(trim(coalesce(v_exp->>'organization_name', '')), ''),
      nullif(trim(coalesce(v_exp->>'role_type', '')), ''),
      trim(v_exp->>'period_text'),
      trim(v_exp->>'description'),
      v_submitted_at
    );
  end loop;

  -- 7) Registro inicial en historial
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

revoke all on function public.submit_candidacy(uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.submit_candidacy(uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb) to service_role;
