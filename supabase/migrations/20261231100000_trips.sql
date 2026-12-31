-- Trips, members and invites. Every table is closed by default: the policies below decide who sees what.

create schema if not exists private;

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  dates text not null default '' check (char_length(dates) <= 60),
  photo_id text not null default 'mirissa' check (char_length(photo_id) <= 40),
  created_at timestamptz not null default now()
);

-- user_id is empty for people the organiser added by name only.
create table public.members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  user_id uuid references auth.users on delete set null,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  role text not null default 'member' check (role in ('organiser', 'member')),
  status text not null default 'maybe' check (status in ('going', 'maybe', 'no')),
  on_board boolean not null default false,
  former boolean not null default false, -- deleted their account, so nobody can take this place
  created_at timestamptz not null default now(),
  unique (trip_id, user_id)
);
create index members_user_id on public.members (user_id);

create table public.invites (
  trip_id uuid primary key references public.trips on delete cascade,
  code text not null unique default replace(gen_random_uuid()::text, '-', '')
);

-- These skip the policies on members, which would otherwise call themselves forever.
create function private.is_member(trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where trip_id = trip and user_id = (select auth.uid()));
$$;

create function private.is_organiser(trip uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where trip_id = trip and user_id = (select auth.uid()) and role = 'organiser');
$$;

alter table public.trips enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;

create policy "members see their trips" on public.trips for select to authenticated using (private.is_member(id));
create policy "organisers edit trips" on public.trips for update to authenticated using (private.is_organiser(id)) with check (private.is_organiser(id));
create policy "organisers delete trips" on public.trips for delete to authenticated using (private.is_organiser(id));

create policy "members see each other" on public.members for select to authenticated using (private.is_member(trip_id));
create policy "organisers add people by name" on public.members for insert to authenticated with check (private.is_organiser(trip_id));
create policy "people edit themselves, organisers edit anyone" on public.members for update to authenticated
  using (user_id = (select auth.uid()) or private.is_organiser(trip_id))
  with check (user_id = (select auth.uid()) or private.is_organiser(trip_id));
-- An organiser cannot leave this way, so a trip always keeps one.
create policy "members leave, organisers remove others" on public.members for delete to authenticated
  using ((user_id = (select auth.uid()) and role = 'member') or (user_id is distinct from (select auth.uid()) and private.is_organiser(trip_id)));

create policy "organisers see the invite" on public.invites for select to authenticated using (private.is_organiser(trip_id));

-- Column grants stop anyone changing roles, or linking an account to a person, except through the functions below.
revoke all on public.trips, public.members, public.invites from anon, authenticated;
grant select, delete on public.trips, public.members to authenticated;
grant update (name, dates, photo_id) on public.trips to authenticated;
grant insert (trip_id, name, status) on public.members to authenticated;
grant update (name, status, on_board) on public.members to authenticated;
grant select on public.invites to authenticated;
grant usage on schema private to authenticated;

create function public.create_trip(trip_name text, trip_dates text, my_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.trips (name, dates) values (btrim(trip_name), btrim(trip_dates)) returning id into new_id;
  insert into public.members (trip_id, user_id, name, role, status) values (new_id, auth.uid(), btrim(my_name), 'organiser', 'going');
  insert into public.invites (trip_id) values (new_id);
  return new_id;
end $$;

-- What someone holding an invite link may see before joining.
create function public.invite_preview(invite_code text)
returns table (trip_id uuid, name text, dates text, joined boolean, open_names jsonb)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.dates, private.is_member(t.id),
    coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name) order by m.name)
              from public.members m where m.trip_id = t.id and m.user_id is null and not m.former), '[]'::jsonb)
  from public.invites i join public.trips t on t.id = i.trip_id
  where i.code = invite_code and auth.uid() is not null;
$$;

create function public.join_trip(invite_code text, my_name text, claim uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare trip uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select i.trip_id into trip from public.invites i where i.code = invite_code;
  if trip is null then raise exception 'invite not found'; end if;
  if private.is_member(trip) then return trip; end if;
  if claim is null then
    insert into public.members (trip_id, user_id, name) values (trip, auth.uid(), btrim(my_name));
  else
    update public.members set user_id = auth.uid() where id = claim and trip_id = trip and user_id is null and not former;
    if not found then raise exception 'name already taken'; end if;
  end if;
  return trip;
end $$;

create function public.reset_invite(trip uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare new_code text;
begin
  if not private.is_organiser(trip) then raise exception 'organisers only'; end if;
  update public.invites set code = default where trip_id = trip returning code into new_code;
  return new_code;
end $$;

-- Deletes the account. Shared trips stay for the others, without this person's name.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine record; heir uuid;
begin
  if me is null then raise exception 'not signed in'; end if;
  for mine in select m.trip_id from public.members m where m.user_id = me and m.role = 'organiser' loop
    perform 1 from public.trips where id = mine.trip_id for update;
    if not exists (select 1 from public.members where trip_id = mine.trip_id and role = 'organiser' and user_id <> me) then
      select id into heir from public.members where trip_id = mine.trip_id and user_id <> me order by created_at, id limit 1;
      if heir is null then delete from public.trips where id = mine.trip_id;
      else update public.members set role = 'organiser' where id = heir;
      end if;
    end if;
  end loop;
  update public.members set name = 'Former member', role = 'member', status = 'no', on_board = false, former = true, user_id = null where user_id = me;
  delete from auth.users where id = me;
end $$;

revoke execute on function public.create_trip, public.invite_preview, public.join_trip, public.reset_invite, public.delete_account from public, anon;
revoke execute on function private.is_member, private.is_organiser from public;
grant execute on function public.create_trip, public.invite_preview, public.join_trip, public.reset_invite, public.delete_account to authenticated;
grant execute on function private.is_member, private.is_organiser to authenticated;
