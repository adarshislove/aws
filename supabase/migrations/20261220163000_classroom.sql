-- This project is dedicated to the classroom. Only the registration function
-- may provision identities. The browser cannot set raw_app_meta_data.
create schema classroom;
revoke all on schema classroom from public, anon, authenticated;
grant usage on schema classroom to authenticated;

create table classroom.members (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 40),
  is_admin boolean not null default false,
  needs_password_change boolean not null default false
);
create unique index single_instructor on classroom.members(is_admin) where is_admin;

create table classroom.logins (
  id bigint generated always as identity primary key,
  member_id uuid not null references classroom.members(id) on delete cascade,
  signed_in_at timestamptz not null default now()
);
create index logins_by_member on classroom.logins(member_id, id desc);

create table classroom.signup_limits (
  bucket text primary key,
  attempts int not null,
  started_at timestamptz not null
);
alter table classroom.members enable row level security;
alter table classroom.logins enable row level security;
alter table classroom.signup_limits enable row level security;
revoke all on all tables in schema classroom from public, anon, authenticated;

create function classroom.provision_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_app_meta_data->>'stratus_name' is null or
     coalesce(new.email, '') !~ '^[a-f0-9]{64}@classroom[.]invalid$' then
    raise exception 'Use classroom registration';
  end if;
  insert into classroom.members(id, name) values (new.id, new.raw_app_meta_data->>'stratus_name');
  return new;
end $$;
create trigger stratus_members after insert on auth.users
  for each row execute function classroom.provision_member();

create function classroom.password_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update classroom.members set needs_password_change=false where id=new.id and needs_password_change;
  return new;
end $$;
create trigger stratus_changed after update of encrypted_password on auth.users
  for each row when (old.encrypted_password is distinct from new.encrypted_password)
  execute function classroom.password_changed();

-- Session creation happens once on successful sign-in, never on page reload.
create function classroom.record_login() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into classroom.logins(member_id)
    select id from classroom.members where id = new.user_id and not is_admin;
  return new;
end $$;
create trigger stratus_logins after insert on auth.sessions
  for each row execute function classroom.record_login();

create function classroom.current_member()
returns classroom.members language sql stable security definer set search_path = '' as $$
  select m.* from classroom.members m
    join auth.sessions s on s.user_id = m.id
    where m.id = auth.uid() and s.id = (auth.jwt()->>'session_id')::uuid
      and (s.not_after is null or s.not_after > now())
$$;

create function public.classroom_profile()
returns table (id uuid, name text, is_admin boolean, needs_password_change boolean)
language sql stable security invoker set search_path = '' as $$
  select m.* from classroom.current_member() m where m.id is not null
$$;

create function classroom.history(search_name text, page_number int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  caller classroom.members := classroom.current_member();
  results jsonb;
begin
  if caller.is_admin is not true or caller.needs_password_change is not false then
    raise exception 'Instructor access required' using errcode = '42501';
  end if;
  with filtered as (
    select l.id, m.name, l.signed_in_at, m.id as student
    from classroom.logins l join classroom.members m on m.id=l.member_id
    where not m.is_admin and strpos(lower(m.name), lower(left(coalesce(search_name,''),40))) > 0
  ), visible as (
    select id, name, signed_in_at from filtered order by id desc
    limit 15 offset (greatest(0, page_number)::bigint * 15)
  )
  select jsonb_build_object(
    'total', count(*), 'students', count(distinct student),
    'entries', coalesce((select jsonb_agg(v order by v.id desc) from visible v), '[]'::jsonb)
  ) into results from filtered;
  return results;
end $$;
create function public.classroom_history(search_name text default '', page_number int default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select classroom.history(search_name, page_number)
$$;

-- A short-lived, salted address digest and a project-wide ceiling protect
-- signup even if forwarding headers are missing or change. No raw IP stored.
create function public.classroom_allow_signup(address_digest text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  counter int;
  k text;
begin
  delete from classroom.signup_limits where started_at <= now() - interval '5 minutes';
  foreach k in array array['all',address_digest] loop
    insert into classroom.signup_limits as b values(k,1,now())
      on conflict(bucket) do update set attempts=b.attempts+1
      returning attempts into counter;
    if counter > (case when k='all' then 150 else 50 end) then return false; end if;
  end loop;
  return true;
end $$;

revoke execute on all functions in schema classroom from public, anon, authenticated;
revoke execute on function public.classroom_profile(), public.classroom_history(text,int),
  public.classroom_allow_signup(text) from public, anon, authenticated;
grant execute on function classroom.current_member(), classroom.history(text,int),
  public.classroom_profile(), public.classroom_history(text,int) to authenticated;
grant execute on function public.classroom_allow_signup(text) to service_role;
