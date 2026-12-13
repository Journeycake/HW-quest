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
begin
  if p_token is null or length(p_token) <> 64 then
    raise exception 'bad token';
  end if;
  if p_blob is null or length(p_blob) > 3000000 then
    raise exception 'data too large';
  end if;

  select * into cur from public.hwq_vault where fid = p_fid for update;

  if not found then
    if p_version <> 0 then
      return -1;
    end if;
    insert into public.hwq_vault (fid, token_hash, blob, version)
    values (p_fid, h, p_blob, 1);
    return 1;
  end if;

  if cur.token_hash <> h then
    raise exception 'access denied';
  end if;
  if cur.version <> p_version then
    return -1;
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
  return found;
end;
$$;

revoke all on function public.hwq_get(uuid, text)                 from public;
revoke all on function public.hwq_put(uuid, text, text, bigint)   from public;
revoke all on function public.hwq_delete(uuid, text)              from public;
grant execute on function public.hwq_get(uuid, text)               to anon, authenticated;
grant execute on function public.hwq_put(uuid, text, text, bigint) to anon, authenticated;
grant execute on function public.hwq_delete(uuid, text)            to anon, authenticated;
