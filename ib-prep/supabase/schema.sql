-- Supabase schema for IB Prep
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique,
  created_at timestamptz default now(),
  role text default 'user' check (role in ('user','admin'))
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  order_index int not null
);

create table public.submodules (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules on delete cascade,
  slug text unique not null,
  title text not null,
  order_index int not null,
  xp_required int default 0
);

create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  submodule_id uuid references public.submodules on delete cascade,
  front text not null,
  back text not null,
  created_by uuid references public.profiles,
  is_approved boolean default true
);

create table public.mc_questions (
  id uuid primary key default gen_random_uuid(),
  submodule_id uuid references public.submodules on delete cascade,
  prompt text not null,
  choices jsonb not null,      -- [{id:'A', text:'...'}, ...]
  correct_id text not null,
  difficulty text default 'basic'
);

create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  submodule_id uuid references public.submodules on delete cascade,
  xp int default 0,
  lessons_completed int default 0,
  accuracy numeric default 0
);

create table public.user_stats (
  user_id uuid primary key references public.profiles on delete cascade,
  total_xp int default 0,
  current_streak int default 0,
  last_activity_date date,
  hours_by_module jsonb default '{}'::jsonb
);

create table public.user_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  submodule_id uuid references public.submodules on delete cascade,
  event_type text not null,      -- 'prompt_correct','prompt_wrong','lesson_complete'
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table public.user_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  type text check (type in ('flashcard','mcq')),
  content jsonb not null,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  reviewer uuid references public.profiles
);
