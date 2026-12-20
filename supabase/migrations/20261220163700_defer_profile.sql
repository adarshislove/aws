-- GoTrue sets app_metadata during the creation transaction, after INSERT.
-- Validate the final row at commit, including for direct Auth signups.
drop trigger stratus_members on auth.users;
create or replace function classroom.provision_member() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  classroom_name text;
begin
  select u.raw_app_meta_data->>'stratus_name' into classroom_name from auth.users u
    where u.id = new.id and u.email ~ '^[a-f0-9]{64}@classroom[.]invalid$';
  if classroom_name is null then raise exception 'Use classroom registration'; end if;
  insert into classroom.members(id, name) values (new.id, classroom_name);
  return new;
end $$;
create constraint trigger stratus_members after insert on auth.users
  deferrable initially deferred for each row execute function classroom.provision_member();
