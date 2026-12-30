-- HW-quest family sync: run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again; it replaces the functions and keeps existing data.
--
-- Design
--   * Each family's data is encrypted on the device (AES-GCM) before upload.
--     The server stores only ciphertext and never sees the family key.
--   * The table itself is closed to the public API (RLS on, no policies).
--     The app can only reach it through the three functions below.
--   * A family proves access with a token derived from its key. The server
--     stores only a SHA-256 hash of that token.
--   * Limits keep the free database from filling up. Families that already
--     sync are not affected by the limits on new ones (first 2 days).
--     Nothing here deletes any family's data.

create table if not exists public.hwq_vault (
  fid         uuid primary key,
  token_hash  text        not null,
  blob        text        not null,
  version     bigint      not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.hwq_vault enable row level security;
revoke all on table public.hwq_vault from anon, authenticated;

-- Hourly counters for the limits in hwq_put. Holds no family data.
create table if not exists public.hwq_limits (
  k     text        primary key,
  hour  timestamptz not null,
  n     integer     not null,
  bytes bigint      not null
);
alter table public.hwq_limits enable row level security;
revoke all on table public.hwq_limits from anon, authenticated;

-- Count one save under a key; the counter starts again each hour.
create or replace function public.hwq_count(p_k text, p_bytes bigint)
returns public.hwq_limits
language sql
security definer
set search_path = public
as $$
  insert into public.hwq_limits as l (k, hour, n, bytes)
  values (p_k, date_trunc('hour', now()), 1, p_bytes)
  on conflict (k) do update
    set n     = case when l.hour = excluded.hour then l.n + 1 else 1 end,
        bytes = case when l.hour = excluded.hour then l.bytes + excluded.bytes else excluded.bytes end,
        hour  = excluded.hour
  returning l.*;
$$;

-- Read a family's encrypted data. Returns no row if the id or token is wrong.
create or replace function public.hwq_get(p_fid uuid, p_token text)
returns table (blob text, version bigint)
language sql
security definer
set search_path = public
as $$
  select v.blob, v.version
  from public.hwq_vault v
  where v.fid = p_fid
    and v.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
$$;

-- Create or update a family's encrypted data.
-- p_version must equal the version last read (0 to create).
-- Returns the new version, or -1 if someone else saved first (read and merge again).
create or replace function public.hwq_put(p_fid uuid, p_token text, p_blob text, p_version bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  h   text := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  cur public.hwq_vault%rowtype;
  lim public.hwq_limits%rowtype;
  size bigint := coalesce(octet_length(p_blob), 0);
  young bigint;
  grow  bigint;
  total bigint;
  -- limits: change the numbers here
  max_new_hour    constant integer := 20;         -- new families per hour
  max_young_bytes constant bigint  := 30000000;   -- all families in their first 2 days together
  max_young_hour  constant bigint  := 100000000;  -- saved per hour by those families together
  max_family_hour constant bigint  := 300000000;  -- saved per hour by one older family
  max_grow_hour   constant bigint  := 10000000;   -- growth per hour of all older families together
  small_ok        constant bigint  := 100000;     -- older families up to this size don't count as growth
  max_all         constant bigint  := 460000000;  -- older families stop growing here
  max_total       constant bigint  := 400000000;  -- new families stop here (the free plan holds 500 MB)
begin
  if p_token is null or length(p_token) <> 64 then
    raise exception 'bad token';
  end if;
  if p_blob is null or length(p_blob) > 3000000 then
    raise exception 'data too large';
  end if;

  if p_version is null then
    raise exception 'bad version';
  end if;

  select * into cur from public.hwq_vault where fid = p_fid for update;

  if not found and p_version <> 0 then
    return -1;
  end if;
  if cur.fid is not null then
    if cur.token_hash <> h then
      raise exception 'access denied';
    end if;
    if cur.version is distinct from p_version then
      return -1;
    end if;
  end if;

  if cur.fid is null or cur.created_at > now() - interval '2 days' then
    -- a refused save raises an error, which also undoes its count
    lim := public.hwq_count('young', size);
    if lim.bytes > max_young_hour then
      raise exception 'too many new families right now, try again in an hour';
    end if;
    select coalesce(sum(pg_column_size(v.blob)), 0),
           coalesce(sum(pg_column_size(v.blob)) filter (where v.created_at > now() - interval '2 days'), 0)
      into total, young
      from public.hwq_vault v
     where v.fid <> p_fid;
    if young + size > max_young_bytes or total + size > max_total then
      raise exception 'no room for new families right now, try again in 2 days';
    end if;
  else
    lim := public.hwq_count(p_fid::text, size);
    if lim.bytes > max_family_hour then
      raise exception 'too much saved this hour, try again later';
    end if;
    grow := size - greatest(octet_length(cur.blob), small_ok);
    if grow > 0 then
      lim := public.hwq_count('grow', grow);
      if lim.bytes > max_grow_hour then
        raise exception 'too much new data right now, try again in an hour';
      end if;
      select coalesce(sum(pg_column_size(v.blob)), 0) into total
        from public.hwq_vault v where v.fid <> p_fid;
      if total + size > max_all then
        raise exception 'the sync server is full';
      end if;
    end if;
  end if;

  if cur.fid is null then
    lim := public.hwq_count('new', size);
    if lim.n > max_new_hour then
      raise exception 'too many new families right now, try again in an hour';
    end if;
    insert into public.hwq_vault (fid, token_hash, blob, version)
    values (p_fid, h, p_blob, 1);
    return 1;
  end if;

  update public.hwq_vault
     set blob = p_blob, version = cur.version + 1, updated_at = now()
   where fid = p_fid;
  return cur.version + 1;
end;
$$;

-- Permanently delete a family's data from the server.
create or replace function public.hwq_delete(p_fid uuid, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.hwq_vault
   where fid = p_fid
     and token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  if found then
    delete from public.hwq_limits where k = p_fid::text;
    return true;
  end if;
  return false;
end;
$$;

-- ---------- Teacher links (school check-in, part T1) ----------
-- One row per teacher per kid. It holds two locked boxes, kept apart from the family's box:
--   down: written by family devices, read by the teacher page (name label, grade band, goals)
--   up:   written by the teacher page, read by family devices (marks and notes)
-- The row has no tie to the family's id. Three passes, each stored only as a SHA-256 hash:
--   owner (family devices), read and write (made from the teacher's link; family devices never hold them).
-- An optional 4-digit teacher PIN is checked here, with a wait after 5 wrong tries.
-- A link stops on its end date (July 1, unless the family renews it). Rows ended for 30 days are deleted.
create table if not exists public.hwq_link (
  lid        uuid primary key,
  owner_hash text        not null,
  read_hash  text        not null,
  write_hash text        not null,
  pin_hash   text,
  pin_fails  integer     not null default 0,
  pin_wait   timestamptz,
  ends       date        not null,
  down       text,
  down_v     bigint      not null default 0,
  up         text,
  up_v       bigint      not null default 0,
  seen       timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.hwq_link enable row level security;
revoke all on table public.hwq_link from anon, authenticated;

create or replace function public.hwq_h(p text)
returns text language sql immutable set search_path = public
as $$ select encode(sha256(convert_to(coalesce(p, ''), 'UTF8')), 'hex') $$;

-- The family makes a link. Hashes of the teacher's passes come already hashed (the family never keeps the passes).
create or replace function public.hwq_link_make(p_lid uuid, p_owner text, p_read_hash text, p_write_hash text, p_pin_hash text, p_ends date)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  lim public.hwq_limits%rowtype;
begin
  if p_owner is null or length(p_owner) <> 64 or length(coalesce(p_read_hash, '')) <> 64 or length(coalesce(p_write_hash, '')) <> 64 then
    raise exception 'bad token';
  end if;
  if p_ends is null or p_ends < current_date or p_ends > current_date + 400 then
    raise exception 'bad end date';
  end if;
  lim := public.hwq_count('links', 0);
  if lim.n > 60 then
    raise exception 'too many new teacher links right now, try again in an hour';
  end if;
  if (select count(*) from public.hwq_link) >= 20000 then
    raise exception 'the sync server is full';
  end if;
  delete from public.hwq_link where ends < current_date - 30;
  insert into public.hwq_link (lid, owner_hash, read_hash, write_hash, pin_hash, ends)
  values (p_lid, public.hwq_h(p_owner), p_read_hash, p_write_hash, nullif(p_pin_hash, ''), p_ends);
  return true;
end;
$$;

-- The family changes its own pass (after "Lost a device?"), the end date or the PIN. Null keeps a value; an empty PIN hash removes the PIN.
create or replace function public.hwq_link_edit(p_lid uuid, p_owner text, p_new_owner text, p_pin_hash text, p_ends date)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_new_owner is not null and length(p_new_owner) <> 64 then
    raise exception 'bad token';
  end if;
  if p_ends is not null and (p_ends < current_date or p_ends > current_date + 400) then
    raise exception 'bad end date';
  end if;
  update public.hwq_link
     set owner_hash = case when p_new_owner is null then owner_hash else public.hwq_h(p_new_owner) end,
         pin_hash   = case when p_pin_hash is null then pin_hash else nullif(p_pin_hash, '') end,
         pin_fails  = case when p_pin_hash is null then pin_fails else 0 end,
         ends       = coalesce(p_ends, ends),
         updated_at = now()
   where lid = p_lid and owner_hash = public.hwq_h(p_owner);
  return found;
end;
$$;

-- The family reads the teacher's box. No row: the link was stopped or has been deleted.
create or replace function public.hwq_link_family(p_lid uuid, p_owner text)
returns table (up text, up_v bigint, down_v bigint, seen timestamptz, ends date)
language sql
security definer
set search_path = public
as $$
  select l.up, l.up_v, l.down_v, l.seen, l.ends from public.hwq_link l
   where l.lid = p_lid and l.owner_hash = public.hwq_h(p_owner);
$$;

-- The family writes the box the teacher reads. Returns the new version, or -1 if another device wrote first.
create or replace function public.hwq_link_down(p_lid uuid, p_owner text, p_blob text, p_version bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  cur public.hwq_link%rowtype;
  lim public.hwq_limits%rowtype;
begin
  if p_blob is null or length(p_blob) > 200000 then
    raise exception 'data too large';
  end if;
  select * into cur from public.hwq_link where lid = p_lid for update;
  if not found or cur.owner_hash <> public.hwq_h(p_owner) then
    raise exception 'access denied';
  end if;
  if cur.down_v is distinct from p_version then
    return -1;
  end if;
  lim := public.hwq_count('link:' || p_lid::text, octet_length(p_blob));
  if lim.bytes > 20000000 then
    raise exception 'too much saved this hour, try again later';
  end if;
  update public.hwq_link set down = p_blob, down_v = cur.down_v + 1, updated_at = now() where lid = p_lid;
  return cur.down_v + 1;
end;
$$;

-- PIN and end-date check for the teacher page. Returns null when it may go on, else a reason.
-- It doesn't raise: a raise would undo the count of wrong tries.
create or replace function public.hwq_link_gate(cur public.hwq_link, p_pin text)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if cur.ends < current_date then
    return 'ended';
  end if;
  if cur.pin_hash is null then
    return null;
  end if;
  if cur.pin_wait is not null and cur.pin_wait > now() then
    return 'wait';
  end if;
  if coalesce(p_pin, '') = '' then
    return 'pin';
  end if;
  if public.hwq_h(cur.lid::text || ':' || p_pin) <> cur.pin_hash then
    update public.hwq_link
       set pin_fails = case when cur.pin_fails + 1 >= 5 then 0 else cur.pin_fails + 1 end,
           pin_wait  = case when cur.pin_fails + 1 >= 5 then now() + interval '15 minutes' else pin_wait end
     where lid = cur.lid;
    return case when cur.pin_fails + 1 >= 5 then 'wait' else 'wrong pin' end;
  end if;
  if cur.pin_fails > 0 then
    update public.hwq_link set pin_fails = 0 where lid = cur.lid;
  end if;
  return null;
end;
$$;

-- The teacher page reads both boxes. Returns {why: stopped | ended | pin | wrong pin | wait} or {down, up, up_v, ends}.
create or replace function public.hwq_link_teacher(p_lid uuid, p_read text, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cur public.hwq_link%rowtype;
  why text;
begin
  select * into cur from public.hwq_link where lid = p_lid for update;
  if not found or cur.read_hash <> public.hwq_h(p_read) then
    return jsonb_build_object('why', 'stopped');
  end if;
  why := public.hwq_link_gate(cur, p_pin);
  if why is not null then
    return jsonb_build_object('why', why);
  end if;
  update public.hwq_link set seen = now() where lid = p_lid;
  return jsonb_build_object('down', cur.down, 'up', cur.up, 'up_v', cur.up_v, 'ends', cur.ends);
end;
$$;

-- The teacher page writes its box. Returns {v: new version}, {v: -1} if another device wrote first, or {why}.
create or replace function public.hwq_link_up(p_lid uuid, p_write text, p_pin text, p_blob text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cur public.hwq_link%rowtype;
  lim public.hwq_limits%rowtype;
  why text;
begin
  if p_blob is null or length(p_blob) > 500000 then
    raise exception 'data too large';
  end if;
  select * into cur from public.hwq_link where lid = p_lid for update;
  if not found or cur.write_hash <> public.hwq_h(p_write) then
    return jsonb_build_object('why', 'stopped');
  end if;
  why := public.hwq_link_gate(cur, p_pin);
  if why is not null then
    return jsonb_build_object('why', why);
  end if;
  if cur.up_v is distinct from p_version then
    return jsonb_build_object('v', -1);
  end if;
  lim := public.hwq_count('link:' || p_lid::text, octet_length(p_blob));
  if lim.bytes > 20000000 then
    raise exception 'too much saved this hour, try again later';
  end if;
  update public.hwq_link set up = p_blob, up_v = cur.up_v + 1, seen = now(), updated_at = now() where lid = p_lid;
  return jsonb_build_object('v', cur.up_v + 1);
end;
$$;

-- The family stops a link: both boxes are deleted.
create or replace function public.hwq_link_drop(p_lid uuid, p_owner text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.hwq_link where lid = p_lid and owner_hash = public.hwq_h(p_owner);
  if found then
    delete from public.hwq_limits where k = 'link:' || p_lid::text;
    return true;
  end if;
  return false;
end;
$$;

revoke all on function public.hwq_h(text)                                          from public, anon, authenticated;
revoke all on function public.hwq_link_gate(public.hwq_link, text)                  from public, anon, authenticated;
revoke all on function public.hwq_link_make(uuid, text, text, text, text, date)     from public;
revoke all on function public.hwq_link_edit(uuid, text, text, text, date)           from public;
revoke all on function public.hwq_link_family(uuid, text)                           from public;
revoke all on function public.hwq_link_down(uuid, text, text, bigint)               from public;
revoke all on function public.hwq_link_teacher(uuid, text, text)                    from public;
revoke all on function public.hwq_link_up(uuid, text, text, text, bigint)           from public;
revoke all on function public.hwq_link_drop(uuid, text)                             from public;
grant execute on function public.hwq_link_make(uuid, text, text, text, text, date)  to anon, authenticated;
grant execute on function public.hwq_link_edit(uuid, text, text, text, date)        to anon, authenticated;
grant execute on function public.hwq_link_family(uuid, text)                        to anon, authenticated;
grant execute on function public.hwq_link_down(uuid, text, text, bigint)            to anon, authenticated;
grant execute on function public.hwq_link_teacher(uuid, text, text)                 to anon, authenticated;
grant execute on function public.hwq_link_up(uuid, text, text, text, bigint)        to anon, authenticated;
grant execute on function public.hwq_link_drop(uuid, text)                          to anon, authenticated;

revoke all on function public.hwq_get(uuid, text)                 from public;
revoke all on function public.hwq_put(uuid, text, text, bigint)   from public;
revoke all on function public.hwq_delete(uuid, text)              from public;
revoke all on function public.hwq_count(text, bigint)             from public, anon, authenticated;
grant execute on function public.hwq_get(uuid, text)               to anon, authenticated;
grant execute on function public.hwq_put(uuid, text, text, bigint) to anon, authenticated;
grant execute on function public.hwq_delete(uuid, text)            to anon, authenticated;
