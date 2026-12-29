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

revoke all on function public.hwq_get(uuid, text)                 from public;
revoke all on function public.hwq_put(uuid, text, text, bigint)   from public;
revoke all on function public.hwq_delete(uuid, text)              from public;
revoke all on function public.hwq_count(text, bigint)             from public, anon, authenticated;
grant execute on function public.hwq_get(uuid, text)               to anon, authenticated;
grant execute on function public.hwq_put(uuid, text, text, bigint) to anon, authenticated;
grant execute on function public.hwq_delete(uuid, text)            to anon, authenticated;
