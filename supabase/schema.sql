-- ============================================================
-- CLIENT PROPOSAL — SUPABASE SCHEMA
-- Run this once in your Supabase project (SQL Editor → New query
-- → paste → Run), AFTER doing the two find-and-replace steps:
--
--   1. Replace every  __LOG_SECRET__  with the same random value
--      you put in your LOG_SECRET env var (generate one with:
--      `openssl rand -hex 24` or ask Claude to generate it).
--   2. Review the seed values at the bottom (slug + pricing_v2)
--      so they match lib/proposal.ts.
--
-- Security model: RLS is enabled with NO direct-access policies
-- on the sensitive tables. The only ways in are the
-- security-definer functions below — signatures compute their
-- amounts in the database (the browser can't forge a total),
-- and log reads/writes require the secret only your server has.
-- ============================================================

-- ---------- Proposals ----------
create table if not exists public.client_proposals (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  client_name text not null,
  property_address text not null,
  title text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.client_proposals enable row level security;
create policy "anon read proposals" on public.client_proposals
  for select to anon using (true);

-- ---------- Signatures ----------
create table if not exists public.client_proposal_signatures (
  id uuid primary key default gen_random_uuid(),
  proposal_slug text not null references public.client_proposals(slug) on delete cascade,
  agreement_type text not null,
  signer_name text not null,
  signer_email text,
  signature_image text not null,
  selected_options jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null,
  user_agent text,
  signed_at timestamptz not null default now()
);

alter table public.client_proposal_signatures enable row level security;
-- No policies: unreachable via PostgREST except through the view/RPC below.

-- Safe, read-only status view (no signature image, no email)
create view public.proposal_signature_status
with (security_invoker = off) as
  select proposal_slug, agreement_type, signer_name, signed_at, total,
         selected_options
  from public.client_proposal_signatures;

grant select on public.proposal_signature_status to anon;

-- Signing RPC: validates input, computes the amount from the proposal's
-- pricing config, blocks duplicate signatures per agreement.
-- Drop the pre-2026-09 overload (no p_secret) so re-running this file leaves
-- only the secret-gated version.
drop function if exists public.sign_agreement(text, text, boolean, text, text, text, text);
create or replace function public.sign_agreement(
  p_secret text,
  p_slug text,
  p_agreement text,
  p_include_addon boolean,
  p_signer_name text,
  p_signer_email text,
  p_signature_image text,
  p_user_agent text default null
)
returns table (id uuid, signed_at timestamptz, total numeric, agreement_type text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pricing jsonb;
  v_total numeric;
  v_selected jsonb := '[]'::jsonb;
begin
  if p_secret is distinct from '__LOG_SECRET__' then
    raise exception 'unauthorized';
  end if;
  if p_agreement not in ('design', 'product') then
    raise exception 'invalid agreement';
  end if;
  if length(trim(p_signer_name)) < 2 or length(p_signer_name) > 200 then
    raise exception 'invalid signer name';
  end if;
  if p_signer_email is not null and length(p_signer_email) > 320 then
    raise exception 'invalid email';
  end if;
  if p_signature_image not like 'data:image/png;base64,%'
     or length(p_signature_image) > 400000 then
    raise exception 'invalid signature image';
  end if;

  select cp.data->'pricing_v2' into v_pricing
  from client_proposals cp where cp.slug = p_slug;
  if v_pricing is null then
    raise exception 'unknown proposal';
  end if;

  if exists (
    select 1 from client_proposal_signatures s
    where s.proposal_slug = p_slug and s.agreement_type = p_agreement
  ) then
    raise exception 'already signed';
  end if;

  if p_agreement = 'design' then
    v_total := (v_pricing->>'design_fee')::numeric;
  else
    v_total := (v_pricing->>'product_base')::numeric;
    if p_include_addon then
      v_total := v_total + (v_pricing->>'addon')::numeric;
      v_selected := '["addon"]'::jsonb;
    end if;
  end if;

  return query
  insert into client_proposal_signatures
    (proposal_slug, agreement_type, signer_name, signer_email, signature_image,
     selected_options, total, user_agent)
  values
    (p_slug, p_agreement, trim(p_signer_name),
     nullif(trim(coalesce(p_signer_email,'')), ''),
     p_signature_image, v_selected, v_total, left(p_user_agent, 500))
  returning client_proposal_signatures.id,
            client_proposal_signatures.signed_at,
            client_proposal_signatures.total,
            client_proposal_signatures.agreement_type;
end;
$$;

revoke all on function public.sign_agreement from public;
grant execute on function public.sign_agreement(text, text, text, boolean, text, text, text, text) to anon;

-- ---------- Access log ----------
create table if not exists public.proposal_access_log (
  id uuid primary key default gen_random_uuid(),
  proposal_slug text not null,
  party text not null,
  identity text,
  user_agent text,
  ip text,
  geo text,
  created_at timestamptz not null default now()
);

alter table public.proposal_access_log enable row level security;

create or replace function public.log_proposal_access(
  p_secret text, p_slug text, p_party text, p_identity text,
  p_user_agent text, p_ip text default null, p_geo text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret <> '__LOG_SECRET__' then
    raise exception 'unauthorized';
  end if;
  insert into proposal_access_log (proposal_slug, party, identity, user_agent, ip, geo)
  values (p_slug, p_party, left(p_identity, 320), left(p_user_agent, 500),
          left(p_ip, 64), left(p_geo, 160));
end;
$$;

create or replace function public.get_proposal_access_log(p_secret text, p_slug text)
returns table (party text, identity text, user_agent text, ip text, geo text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret <> '__LOG_SECRET__' then
    raise exception 'unauthorized';
  end if;
  return query
  select l.party, l.identity, l.user_agent, l.ip, l.geo, l.created_at
  from proposal_access_log l
  where l.proposal_slug = p_slug
  order by l.created_at desc
  limit 500;
end;
$$;

revoke all on function public.log_proposal_access from public;
revoke all on function public.get_proposal_access_log from public;
grant execute on function public.log_proposal_access(text, text, text, text, text, text, text) to anon;
grant execute on function public.get_proposal_access_log(text, text) to anon;

-- ---------- Interest signals ("tell me more" clicks) ----------
create table if not exists public.proposal_interest (
  id uuid primary key default gen_random_uuid(),
  proposal_slug text not null,
  item text not null,
  party text,
  identity text,
  user_agent text,
  ip text,
  geo text,
  created_at timestamptz not null default now()
);

alter table public.proposal_interest enable row level security;

create or replace function public.record_proposal_interest(
  p_secret text, p_slug text, p_item text, p_party text, p_identity text,
  p_user_agent text, p_ip text default null, p_geo text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret <> '__LOG_SECRET__' then
    raise exception 'unauthorized';
  end if;
  insert into proposal_interest (proposal_slug, item, party, identity, user_agent, ip, geo)
  values (p_slug, left(p_item, 80), left(p_party, 40), left(p_identity, 320),
          left(p_user_agent, 500), left(p_ip, 64), left(p_geo, 160));
end;
$$;

create or replace function public.get_proposal_interest(p_secret text, p_slug text)
returns table (item text, party text, identity text, geo text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret <> '__LOG_SECRET__' then
    raise exception 'unauthorized';
  end if;
  return query
  select i.item, i.party, i.identity, i.geo, i.created_at
  from proposal_interest i
  where i.proposal_slug = p_slug
  order by i.created_at desc
  limit 200;
end;
$$;

revoke all on function public.record_proposal_interest from public;
revoke all on function public.get_proposal_interest from public;
grant execute on function public.record_proposal_interest(text, text, text, text, text, text, text, text) to anon;
grant execute on function public.get_proposal_interest(text, text) to anon;

-- ---------- Seed your proposal ----------
-- TODO: keep slug in sync with lib/proposal.ts (PROPOSAL.slug) and the
-- pricing values in sync with DESIGN_FEE / PRODUCT_BASE / ADDON_PRICE.
insert into public.client_proposals (slug, client_name, property_address, title, data)
values (
  'sample-project',
  'The Sample Family',
  '123 Main Street, Anytown, USA',
  'Custom Golf Simulator',
  jsonb_build_object(
    'pricing_v2', jsonb_build_object(
      'design_fee', 1000,
      'product_base', 10000,
      'addon', 2000
    )
  )
)
on conflict (slug) do update set
  client_name = excluded.client_name,
  property_address = excluded.property_address,
  title = excluded.title,
  data = excluded.data,
  updated_at = now();
