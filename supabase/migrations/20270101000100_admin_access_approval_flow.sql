-- Owner-approved administration access.
-- The configured primary owner remains the sole authority for access approvals and revocations.
create table if not exists public.admin_access_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','revoked')),
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  is_primary boolean not null default false
);

alter table public.admin_access_requests enable row level security;
revoke all on table public.admin_access_requests from public, anon, authenticated;
grant select on table public.admin_access_requests to authenticated;

create or replace function public.is_primary_admin_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_access_requests ar
    where ar.user_id = auth.uid()
      and ar.is_primary
      and ar.status = 'approved'
  );
$$;

revoke all on function public.is_primary_admin_owner() from public, anon;
grant execute on function public.is_primary_admin_owner() to authenticated;

drop policy if exists "Owners can read admin access requests" on public.admin_access_requests;
create policy "Owners can read admin access requests"
  on public.admin_access_requests
  for select
  to authenticated
  using (public.is_primary_admin_owner());

-- The current primary account is verified against the existing owner list before seeding.
do $$
begin
  if not exists (
    select 1
    from public.owner_accounts oa
    join auth.users u on u.id = oa.user_id
    where pg_catalog.lower(pg_catalog.btrim(u.email)) = 'hasandeeb2326@gmail.com'
  ) then
    raise exception 'configured_primary_owner_not_found';
  end if;
end;
$$;

-- Preserve every existing owner; identify the known primary account explicitly.
insert into public.admin_access_requests
  (user_id, email, status, requested_at, reviewed_at, is_primary)
select
  ranked.user_id,
  pg_catalog.lower(ranked.email),
  'approved',
  ranked.created_at,
  ranked.created_at,
  ranked.owner_rank = 1
from (
  select
    oa.user_id,
    u.email,
    oa.created_at,
    pg_catalog.row_number() over (
      order by (pg_catalog.lower(pg_catalog.btrim(u.email)) = 'hasandeeb2326@gmail.com') desc,
               oa.created_at asc,
               oa.user_id asc
    ) as owner_rank
  from public.owner_accounts oa
  join auth.users u on u.id = oa.user_id
  where u.email is not null
) ranked
on conflict (user_id) do nothing;

create unique index if not exists admin_access_requests_one_primary_idx
  on public.admin_access_requests (is_primary)
  where is_primary;

create or replace function public.request_admin_access()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_status text;
begin
  if v_user_id is null then
    raise exception 'authentication_required';
  end if;

  select pg_catalog.lower(pg_catalog.btrim(u.email))
    into v_email
  from auth.users u
  where u.id = v_user_id
    and u.email_confirmed_at is not null
    and u.email is not null;

  if v_email is null then
    raise exception 'verified_email_required';
  end if;

  if exists (
    select 1 from public.owner_accounts oa where oa.user_id = v_user_id
  ) then
    return 'approved';
  end if;

  insert into public.admin_access_requests (user_id, email, status)
  values (v_user_id, v_email, 'pending')
  on conflict (user_id) do update
    set email = excluded.email,
        status = case
          when public.admin_access_requests.status in ('rejected', 'revoked') then 'pending'
          else public.admin_access_requests.status
        end,
        requested_at = case
          when public.admin_access_requests.status in ('rejected', 'revoked') then pg_catalog.now()
          else public.admin_access_requests.requested_at
        end,
        reviewed_at = case
          when public.admin_access_requests.status in ('rejected', 'revoked') then null
          else public.admin_access_requests.reviewed_at
        end,
        reviewed_by = case
          when public.admin_access_requests.status in ('rejected', 'revoked') then null
          else public.admin_access_requests.reviewed_by
        end;

  select ar.status into v_status
  from public.admin_access_requests ar
  where ar.user_id = v_user_id;

  return coalesce(v_status, 'pending');
end;
$$;

create or replace function public.approve_admin_access_request(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_status text;
begin
  if auth.uid() is null or not public.is_primary_admin_owner() then
    raise exception 'primary_owner_access_required';
  end if;

  select pg_catalog.lower(pg_catalog.btrim(u.email))
    into v_email
  from auth.users u
  where u.id = p_user_id
    and u.email_confirmed_at is not null
    and u.email is not null;

  if v_email is null then
    raise exception 'target_email_not_verified';
  end if;

  select ar.status into v_status
  from public.admin_access_requests ar
  where ar.user_id = p_user_id
  for update;

  if not found or v_status <> 'pending' then
    raise exception 'pending_access_request_not_found';
  end if;

  insert into public.owner_accounts (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  update public.admin_access_requests
  set email = v_email,
      status = 'approved',
      reviewed_at = pg_catalog.now(),
      reviewed_by = auth.uid()
  where user_id = p_user_id;

  return true;
end;
$$;

create or replace function public.reject_admin_access_request(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_primary_admin_owner() then
    raise exception 'primary_owner_access_required';
  end if;

  update public.admin_access_requests
  set status = 'rejected',
      reviewed_at = pg_catalog.now(),
      reviewed_by = auth.uid()
  where user_id = p_user_id
    and status = 'pending';

  if not found then
    raise exception 'pending_access_request_not_found';
  end if;

  return true;
end;
$$;

create or replace function public.revoke_admin_access(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_primary boolean;
begin
  if auth.uid() is null or not public.is_primary_admin_owner() then
    raise exception 'primary_owner_access_required';
  end if;

  select ar.is_primary into v_is_primary
  from public.admin_access_requests ar
  where ar.user_id = p_user_id
    and ar.status = 'approved'
  for update;

  if not found then
    raise exception 'approved_access_record_not_found';
  end if;

  if v_is_primary then
    raise exception 'primary_owner_cannot_be_revoked';
  end if;

  delete from public.owner_accounts
  where user_id = p_user_id;

  update public.admin_access_requests
  set status = 'revoked',
      reviewed_at = pg_catalog.now(),
      reviewed_by = auth.uid()
  where user_id = p_user_id;

  return true;
end;
$$;

revoke all on function public.is_primary_admin_owner() from public, anon;
revoke all on function public.request_admin_access() from public, anon;
revoke all on function public.approve_admin_access_request(uuid) from public, anon;
revoke all on function public.reject_admin_access_request(uuid) from public, anon;
revoke all on function public.revoke_admin_access(uuid) from public, anon;

grant execute on function public.is_primary_admin_owner() to authenticated;
grant execute on function public.request_admin_access() to authenticated;
grant execute on function public.approve_admin_access_request(uuid) to authenticated;
grant execute on function public.reject_admin_access_request(uuid) to authenticated;
grant execute on function public.revoke_admin_access(uuid) to authenticated;
