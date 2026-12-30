-- ============================================================================
-- Plataforma de Candidaturas IEEE-UTN 2027
-- Migración 0004: Período oficial de candidaturas, cuenta regresiva y auditoría
-- ============================================================================

-- 1. Tabla singleton de configuración del período electoral
-- Se almacena siempre en UTC (timestamptz) y se presenta/configura en America/Guayaquil.
create table if not exists public.candidacy_period (
  singleton_key boolean primary key default true check (singleton_key = true),
  id uuid not null default gen_random_uuid() unique,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  timezone text not null default 'America/Guayaquil' check (timezone = 'America/Guayaquil'),
  is_enabled boolean not null default true,
  updated_by uuid references public.administrators(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_period_closes_after_opens check (closes_at > opens_at)
);

drop trigger if exists trg_candidacy_period_updated_at on public.candidacy_period;
create trigger trg_candidacy_period_updated_at
  before update on public.candidacy_period
  for each row execute function public.handle_updated_at();

alter table public.candidacy_period enable row level security;

-- Solo administradores activos pueden consultar la tabla completa (incluyendo updated_by)
drop policy if exists "admins_select_candidacy_period" on public.candidacy_period;
create policy "admins_select_candidacy_period"
  on public.candidacy_period for select
  to authenticated
  using (public.is_admin());

-- Nota: Las modificaciones se ejecutan exclusivamente mediante RPCs SECURITY DEFINER
-- restringidas a super_admin para garantizar validación y auditoría obligatoria.

-- 2. Historial inmutable de auditoría del período
create table if not exists public.candidacy_period_audit_log (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null,
  administrator_id uuid references public.administrators(id) on delete set null,
  administrator_name text not null,
  administrator_email text not null,
  action text not null check (action in ('created', 'updated', 'enabled', 'suspended')),
  previous_opens_at timestamptz,
  previous_closes_at timestamptz,
  previous_is_enabled boolean,
  new_opens_at timestamptz not null,
  new_closes_at timestamptz not null,
  new_is_enabled boolean not null,
  timezone text not null default 'America/Guayaquil',
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_period_audit_created_at
  on public.candidacy_period_audit_log (created_at desc);

alter table public.candidacy_period_audit_log enable row level security;

drop policy if exists "admins_select_period_audit_log" on public.candidacy_period_audit_log;
create policy "admins_select_period_audit_log"
  on public.candidacy_period_audit_log for select
  to authenticated
  using (public.is_admin());

-- 3. RPC pública segura: expone únicamente fechas, estado y hora oficial del servidor
create or replace function public.get_public_candidacy_period()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select jsonb_build_object(
        'configured', true,
        'id', p.id,
        'opensAt', p.opens_at,
        'closesAt', p.closes_at,
        'timezone', p.timezone,
        'isEnabled', p.is_enabled,
        'updatedAt', p.updated_at,
        'serverNow', now()
      )
      from public.candidacy_period p
      where p.singleton_key = true
      limit 1
    ),
    jsonb_build_object(
      'configured', false,
      'id', null,
      'opensAt', null,
      'closesAt', null,
      'timezone', 'America/Guayaquil',
      'isEnabled', false,
      'updatedAt', null,
      'serverNow', now()
    )
  );
$$;

revoke all on function public.get_public_candidacy_period() from public;
grant execute on function public.get_public_candidacy_period() to anon, authenticated, service_role;

-- 4. RPC exclusiva de super_admin: crear o actualizar fechas y estado del período
create or replace function public.upsert_candidacy_period(
  p_opens_at timestamptz,
  p_closes_at timestamptz,
  p_is_enabled boolean,
  p_note text default null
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
  v_existing record;
  v_saved record;
  v_action text;
  v_clean_note text := nullif(trim(coalesce(p_note, '')), '');
  v_now timestamptz := now();
begin
  if not public.is_super_admin() then
    raise exception 'Solo un usuario con rol super_admin puede configurar el período de candidaturas'
      using errcode = '42501';
  end if;

  if p_opens_at is null or p_closes_at is null then
    raise exception 'Las fechas de apertura y cierre son obligatorias';
  end if;

  if p_closes_at <= p_opens_at then
    raise exception 'La fecha y hora de cierre deben ser posteriores a las de apertura';
  end if;

  select full_name, email
  into v_admin_name, v_admin_email
  from public.administrators
  where id = v_admin_id
    and active = true
    and role = 'super_admin';

  if not found then
    raise exception 'Administrador no autorizado' using errcode = '42501';
  end if;

  select id, opens_at, closes_at, is_enabled
  into v_existing
  from public.candidacy_period
  where singleton_key = true
  for update;

  if not found then
    v_action := 'created';
    insert into public.candidacy_period (
      singleton_key,
      opens_at,
      closes_at,
      timezone,
      is_enabled,
      updated_by,
      created_at,
      updated_at
    )
    values (
      true,
      p_opens_at,
      p_closes_at,
      'America/Guayaquil',
      coalesce(p_is_enabled, true),
      v_admin_id,
      v_now,
      v_now
    )
    returning id, opens_at, closes_at, timezone, is_enabled, updated_at
    into v_saved;
  else
    if v_existing.opens_at = p_opens_at
      and v_existing.closes_at = p_closes_at
      and v_existing.is_enabled <> coalesce(p_is_enabled, true) then
      v_action := case when coalesce(p_is_enabled, true) then 'enabled' else 'suspended' end;
    else
      v_action := 'updated';
    end if;

    update public.candidacy_period
    set opens_at = p_opens_at,
        closes_at = p_closes_at,
        timezone = 'America/Guayaquil',
        is_enabled = coalesce(p_is_enabled, true),
        updated_by = v_admin_id,
        updated_at = v_now
    where singleton_key = true
    returning id, opens_at, closes_at, timezone, is_enabled, updated_at
    into v_saved;
  end if;

  insert into public.candidacy_period_audit_log (
    period_id,
    administrator_id,
    administrator_name,
    administrator_email,
    action,
    previous_opens_at,
    previous_closes_at,
    previous_is_enabled,
    new_opens_at,
    new_closes_at,
    new_is_enabled,
    timezone,
    note,
    created_at
  )
  values (
    v_saved.id,
    v_admin_id,
    v_admin_name,
    v_admin_email,
    v_action,
    case when v_existing.id is not null then v_existing.opens_at else null end,
    case when v_existing.id is not null then v_existing.closes_at else null end,
    case when v_existing.id is not null then v_existing.is_enabled else null end,
    v_saved.opens_at,
    v_saved.closes_at,
    v_saved.is_enabled,
    v_saved.timezone,
    v_clean_note,
    v_now
  );

  return jsonb_build_object(
    'configured', true,
    'id', v_saved.id,
    'opensAt', v_saved.opens_at,
    'closesAt', v_saved.closes_at,
    'timezone', v_saved.timezone,
    'isEnabled', v_saved.is_enabled,
    'updatedAt', v_saved.updated_at,
    'serverNow', v_now
  );
end;
$$;

revoke all on function public.upsert_candidacy_period(timestamptz, timestamptz, boolean, text) from public, anon;
grant execute on function public.upsert_candidacy_period(timestamptz, timestamptz, boolean, text) to authenticated, service_role;

-- 5. RPC exclusiva de super_admin: activar o suspender temporalmente
create or replace function public.toggle_candidacy_period_enabled(
  p_is_enabled boolean,
  p_note text default null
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
  v_existing record;
  v_clean_note text := nullif(trim(coalesce(p_note, '')), '');
  v_now timestamptz := now();
begin
  if not public.is_super_admin() then
    raise exception 'Solo un usuario con rol super_admin puede modificar el estado del período'
      using errcode = '42501';
  end if;

  select full_name, email
  into v_admin_name, v_admin_email
  from public.administrators
  where id = v_admin_id
    and active = true
    and role = 'super_admin';

  if not found then
    raise exception 'Administrador no autorizado' using errcode = '42501';
  end if;

  select id, opens_at, closes_at, timezone, is_enabled
  into v_existing
  from public.candidacy_period
  where singleton_key = true
  for update;

  if not found then
    raise exception 'Primero debes configurar las fechas de apertura y cierre del período';
  end if;

  update public.candidacy_period
  set is_enabled = p_is_enabled,
      updated_by = v_admin_id,
      updated_at = v_now
  where singleton_key = true;

  insert into public.candidacy_period_audit_log (
    period_id,
    administrator_id,
    administrator_name,
    administrator_email,
    action,
    previous_opens_at,
    previous_closes_at,
    previous_is_enabled,
    new_opens_at,
    new_closes_at,
    new_is_enabled,
    timezone,
    note,
    created_at
  )
  values (
    v_existing.id,
    v_admin_id,
    v_admin_name,
    v_admin_email,
    case when p_is_enabled then 'enabled' else 'suspended' end,
    v_existing.opens_at,
    v_existing.closes_at,
    v_existing.is_enabled,
    v_existing.opens_at,
    v_existing.closes_at,
    p_is_enabled,
    v_existing.timezone,
    v_clean_note,
    v_now
  );

  return jsonb_build_object(
    'configured', true,
    'id', v_existing.id,
    'opensAt', v_existing.opens_at,
    'closesAt', v_existing.closes_at,
    'timezone', v_existing.timezone,
    'isEnabled', p_is_enabled,
    'updatedAt', v_now,
    'serverNow', v_now
  );
end;
$$;

revoke all on function public.toggle_candidacy_period_enabled(boolean, text) from public, anon;
grant execute on function public.toggle_candidacy_period_enabled(boolean, text) to authenticated, service_role;
