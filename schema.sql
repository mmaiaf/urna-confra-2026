create table if not exists public.ballots (
 code_hash text primary key,
 eleitor text not null,
 created_at timestamptz not null default now(),
 votos jsonb not null check (jsonb_typeof(votos) = 'array' and jsonb_array_length(votos)=14)
);
alter table public.ballots enable row level security;
revoke all on public.ballots from anon, authenticated;
grant select, insert on public.ballots to service_role;
