-- ============================================================================
-- Plataforma de Candidaturas IEEE-UTN 2027
-- Migración 0002: Carga segura de fotografía del postulante
-- ============================================================================

-- 1. Columna photo_path en public.candidates
-- Almacena la ruta relativa dentro del bucket privado 'candidate-photos'
-- (ejemplo: '{candidacy_id}/profile.jpg'). Nunca una URL pública permanente.
alter table public.candidates
  add column if not exists photo_path text;

-- 2. Actualizar RPC submit_candidacy para persistir photo_path de forma atómica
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
  v_photo_path text;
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
  v_photo_path := nullif(trim(coalesce(p_candidate->>'photo_path', '')), '');
  v_org_type := p_candidacy->>'organization_type';
  v_org := p_candidacy->>'organization';
  v_position := p_candidacy->>'position';
  v_unique_code := public.generate_candidacy_code();
  v_submitted_at := now();

  if v_photo_path is null then
    raise exception 'La fotografía del postulante es obligatoria';
  end if;

  -- 1) Insertar estudiante (UNIQUE en cédula y correo institucional)
  insert into public.candidates (
    first_name,
    last_name,
    identification_number,
    institutional_email,
    phone,
    career,
    semester,
    photo_path
  )
  values (
    trim(p_candidate->>'first_name'),
    trim(p_candidate->>'last_name'),
    trim(p_candidate->>'identification_number'),
    lower(trim(p_candidate->>'institutional_email')),
    trim(p_candidate->>'phone'),
    trim(p_candidate->>'career'),
    v_semester,
    v_photo_path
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

-- 3. Bucket privado 'candidate-photos' en Supabase Storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-photos',
  'candidate-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins_read_candidate_photos" on storage.objects;
create policy "admins_read_candidate_photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'candidate-photos'
    and public.is_admin()
  );

-- Nota de seguridad: No se permiten INSERT/UPDATE/DELETE directos desde anon ni authenticated.
-- Las cargas se realizan mediante URLs firmadas de un solo uso generadas en el servidor
-- con service_role tras validar formato, MIME real (magic bytes) y tamaño.
