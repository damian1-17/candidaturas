-- ============================================================================
-- Plataforma de Candidaturas IEEE-UTN 2027
-- Migración 0003: Eliminación segura de candidaturas y auditoría persistente
-- ============================================================================

-- 1. Función helper: verifica si el usuario autenticado es super_admin activo
create or replace function public.is_super_admin()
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
      and a.role = 'super_admin'
  );
$$;

-- 2. Tabla inmutable de auditoría de eliminaciones
-- NO posee FK ON DELETE CASCADE hacia candidacies para que el historial persista
-- después de eliminar una candidatura.
create table if not exists public.deletion_audit_log (
  id uuid primary key default gen_random_uuid(),
  candidacy_id uuid not null,
  unique_code text not null,
  candidate_name text not null,
  candidate_email text not null,
  identification_number text not null,
  organization text not null,
  position text not null,
  previous_status text not null,
  administrator_id uuid references public.administrators(id) on delete set null,
  administrator_name text not null,
  administrator_email text not null,
  reason text not null check (char_length(trim(reason)) >= 5),
  deleted_at timestamptz not null default now()
);

create index if not exists idx_deletion_audit_deleted_at
  on public.deletion_audit_log (deleted_at desc);
create index if not exists idx_deletion_audit_candidacy_id
  on public.deletion_audit_log (candidacy_id);

alter table public.deletion_audit_log enable row level security;

drop policy if exists "admins_select_deletion_audit_log" on public.deletion_audit_log;
create policy "admins_select_deletion_audit_log"
  on public.deletion_audit_log for select
  to authenticated
  using (public.is_admin());

-- Nota: No se crean políticas INSERT/UPDATE/DELETE para anon ni authenticated.
-- La inserción ocurre exclusivamente dentro de la RPC delete_candidacy_with_audit.

-- 3. Política RLS DELETE en candidacies restringida exclusivamente a super_admin
drop policy if exists "super_admins_delete_candidacies" on public.candidacies;
create policy "super_admins_delete_candidacies"
  on public.candidacies for delete
  to authenticated
  using (public.is_super_admin());

-- 4. RPC transaccional: elimina candidatura, registra auditoría y devuelve
-- las rutas de Storage a limpiar (documentos y, solo si el estudiante no tiene
-- otras candidaturas, su fotografía y registro en candidates).
create or replace function public.delete_candidacy_with_audit(
  p_candidacy_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_admin_name text;
  v_admin_email text;
  v_clean_reason text := trim(coalesce(p_reason, ''));
  v_candidacy record;
  v_candidate record;
  v_doc_paths text[];
  v_other_count integer;
  v_photo_path text := null;
  v_deleted_candidate boolean := false;
  v_deleted_at timestamptz := now();
begin
  -- Validar permiso exclusivo de super_admin
  if not public.is_super_admin() then
    raise exception 'Solo un usuario con rol super_admin puede eliminar candidaturas'
      using errcode = '42501';
  end if;

  -- Validar motivo obligatorio
  if char_length(v_clean_reason) < 5 then
    raise exception 'Debe indicar un motivo de eliminación de al menos 5 caracteres';
  end if;

  -- Datos del administrador ejecutor
  select full_name, email
  into v_admin_name, v_admin_email
  from public.administrators
  where id = v_admin_id
    and active = true
    and role = 'super_admin';

  if not found then
    raise exception 'Administrador no autorizado' using errcode = '42501';
  end if;

  -- Bloquear fila de la candidatura para evitar eliminaciones concurrentes
  select id, candidate_id, unique_code, organization, position, status
  into v_candidacy
  from public.candidacies
  where id = p_candidacy_id
  for update;

  if not found then
    raise exception 'Candidatura no encontrada' using errcode = 'P0002';
  end if;

  -- Bloquear y obtener datos del postulante
  select id, first_name, last_name, institutional_email, identification_number, photo_path
  into v_candidate
  from public.candidates
  where id = v_candidacy.candidate_id
  for update;

  -- Obtener rutas de documentos asociados antes del borrado en cascada
  select coalesce(array_agg(storage_path), array[]::text[])
  into v_doc_paths
  from public.documents
  where candidacy_id = p_candidacy_id;

  -- Verificar si el postulante tiene otras candidaturas registradas
  select count(*)
  into v_other_count
  from public.candidacies
  where candidate_id = v_candidacy.candidate_id
    and id <> p_candidacy_id;

  -- 1) Registrar auditoría persistente ANTES de eliminar
  insert into public.deletion_audit_log (
    candidacy_id,
    unique_code,
    candidate_name,
    candidate_email,
    identification_number,
    organization,
    position,
    previous_status,
    administrator_id,
    administrator_name,
    administrator_email,
    reason,
    deleted_at
  )
  values (
    v_candidacy.id,
    v_candidacy.unique_code,
    v_candidate.first_name || ' ' || v_candidate.last_name,
    v_candidate.institutional_email,
    v_candidate.identification_number,
    v_candidacy.organization,
    v_candidacy.position,
    v_candidacy.status,
    v_admin_id,
    v_admin_name,
    v_admin_email,
    v_clean_reason,
    v_deleted_at
  );

  -- 2) Eliminar candidatura (elimina en cascada requirement_declarations,
  --    documents, presidential_experience y review_history)
  delete from public.candidacies
  where id = p_candidacy_id;

  -- 3) Solo si el postulante NO está asociado a otras candidaturas, eliminar
  --    su registro personal y devolver photo_path para limpiar Storage
  if v_other_count = 0 then
    v_photo_path := nullif(trim(coalesce(v_candidate.photo_path, '')), '');
    delete from public.candidates
    where id = v_candidacy.candidate_id;
    v_deleted_candidate := true;
  end if;

  return jsonb_build_object(
    'candidacyId', v_candidacy.id,
    'uniqueCode', v_candidacy.unique_code,
    'candidateName', v_candidate.first_name || ' ' || v_candidate.last_name,
    'documentPaths', to_jsonb(v_doc_paths),
    'photoPath', v_photo_path,
    'deletedCandidate', v_deleted_candidate,
    'deletedAt', v_deleted_at
  );
end;
$$;

revoke all on function public.delete_candidacy_with_audit(uuid, text) from public, anon;
grant execute on function public.delete_candidacy_with_audit(uuid, text) to authenticated, service_role;
