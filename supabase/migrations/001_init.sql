-- SagotKita initial database schema
-- Run this whole file once in Supabase Dashboard → SQL Editor → New query → Run.
-- It is safe to run again (it skips anything that already exists).

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────
-- Profiles (one row per signed-up user)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  organization text,
  avatar_id int,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  language text not null default 'Taglish',
  answer_length text not null default 'Short',
  save_history boolean not null default true,
  email_updates boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Documents (uploaded PDFs / images)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  page_count int not null default 0,
  overview text,
  suggested_questions jsonb not null default '[]'::jsonb,
  gemini_file_uri text,
  gemini_expires_at timestamptz,
  last_opened_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists documents_user_idx
  on public.documents (user_id, created_at desc);
create index if not exists documents_last_opened_idx
  on public.documents (last_opened_at);

-- Extracted text per page (used for Groq fallback + fast page lookup)
create table if not exists public.document_pages (
  document_id uuid not null references public.documents (id) on delete cascade,
  page_number int not null,
  content text not null default '',
  primary key (document_id, page_number)
);

-- ─────────────────────────────────────────────────────────────
-- Chats + messages
-- ─────────────────────────────────────────────────────────────
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chats_user_idx
  on public.chats (user_id, updated_at desc);
create index if not exists chats_document_idx
  on public.chats (document_id, updated_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  page text,
  quote text,
  follow_ups jsonb not null default '[]'::jsonb,
  provider text,
  created_at timestamptz not null default now()
);
create index if not exists messages_chat_idx
  on public.messages (chat_id, created_at);

-- ─────────────────────────────────────────────────────────────
-- Daily question usage (resets at midnight Philippine time)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.usage_daily (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  questions_asked int not null default 0,
  primary key (user_id, day)
);

-- Reserve 1 question. Returns the new count, or NULL if the limit is reached.
create or replace function public.reserve_question(p_user_id uuid, p_limit int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (now() at time zone 'Asia/Manila')::date;
  v_count int;
begin
  if p_limit <= 0 then
    return null;
  end if;

  insert into public.usage_daily (user_id, day, questions_asked)
  values (p_user_id, v_day, 1)
  on conflict (user_id, day) do update
    set questions_asked = public.usage_daily.questions_asked + 1
    where public.usage_daily.questions_asked < p_limit
  returning questions_asked into v_count;

  return v_count;
end;
$$;

-- Give back 1 question (used when the AI fails to answer).
create or replace function public.refund_question(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.usage_daily
     set questions_asked = greatest(questions_asked - 1, 0)
   where user_id = p_user_id
     and day = (now() at time zone 'Asia/Manila')::date;
end;
$$;

-- Only the backend (secret / service role key) may call these.
revoke execute on function public.reserve_question(uuid, int) from public, anon, authenticated;
revoke execute on function public.refund_question(uuid) from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Auto-create a profile when someone signs up
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- Row Level Security: users can only see their own rows
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.document_pages enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.usage_daily enable row level security;

drop policy if exists "Own profile" on public.profiles;
create policy "Own profile" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Own documents" on public.documents;
create policy "Own documents" on public.documents
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Own document pages" on public.document_pages;
create policy "Own document pages" on public.document_pages
  for select using (
    exists (
      select 1 from public.documents d
      where d.id = document_id and d.user_id = auth.uid()
    )
  );

drop policy if exists "Own chats" on public.chats;
create policy "Own chats" on public.chats
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Own messages" on public.messages;
create policy "Own messages" on public.messages
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Own usage" on public.usage_daily;
create policy "Own usage" on public.usage_daily
  for select using (user_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- Private storage bucket for uploaded files (max 50 MB each)
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pdfs',
  'pdfs',
  false,
  52428800,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;
