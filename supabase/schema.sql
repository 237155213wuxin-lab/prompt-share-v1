-- Supabase schema for the team prompt app.
-- Run this in Supabase SQL Editor before deploying the Vercel app.

create table if not exists public.users (
  id text primary key,
  username text not null unique,
  nickname text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  user_id text not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.prompts (
  id text primary key,
  theme text not null,
  content text not null,
  image_path text,
  author_id text not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id text not null references public.users(id) on delete cascade,
  prompt_id text not null references public.prompts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, prompt_id)
);

create index if not exists prompts_author_id_idx on public.prompts(author_id);
create index if not exists prompts_created_at_idx on public.prompts(created_at desc);
create index if not exists favorites_prompt_id_idx on public.favorites(prompt_id);
create index if not exists sessions_user_id_idx on public.sessions(user_id);
create index if not exists sessions_expires_at_idx on public.sessions(expires_at);

-- Storage setup:
-- Create a public bucket named prompt-images in Supabase Storage.
-- The app will store uploaded reference images there after the Supabase migration.
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
