-- ============================================================
-- Proofly MVP — Supabase SQL Setup
-- Run these statements in the Supabase SQL editor (order matters)
-- ============================================================

-- 1. Profiles table
create table profiles (
  id uuid references auth.users primary key,
  username text unique not null,
  name text,
  title text,
  bio text,
  cta_link text,
  created_at timestamptz default now()
);

-- 2. Proof entries table
create table proof_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  proof_type text check (proof_type in ('text','image','audio')),
  original_content text,
  file_url text,
  ai_headline text,
  ai_result text,
  ai_feedback text,
  ai_service_type text,
  final_headline text,
  final_result text,
  final_feedback text,
  final_service_type text,
  visibility text default 'public' check (visibility in ('public','private')),
  verification_tag text default 'unverified' check (verification_tag in ('verified','unverified','anonymous')),
  sort_order bigint default 0,
  created_at timestamptz default now()
);

-- 3. Row-Level Security
alter table profiles enable row level security;
alter table proof_entries enable row level security;

create policy "Public profiles viewable by all" on profiles
  for select using (true);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Public or own proof viewable" on proof_entries
  for select using (visibility = 'public' or auth.uid() = user_id);

create policy "Users manage own proof" on proof_entries
  for all using (auth.uid() = user_id);
