-- ONEWORLD user-owned data foundation.
-- Apply in the Supabase SQL editor or with the Supabase CLI.
-- RLS is enabled on every table; clients can only access rows owned by auth.uid().

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  preferred_language text not null default 'English' check (preferred_language in ('English', 'తెలుగు')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  is_complete boolean not null default false,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null default 'INR',
  category text not null default 'Everyday' check (char_length(category) <= 40),
  spent_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.vault_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  category text not null default 'Personal' check (char_length(category) <= 40),
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_created_idx on public.tasks(user_id, created_at desc);
create index if not exists expenses_user_spent_idx on public.expenses(user_id, spent_at desc);
create index if not exists vault_documents_user_created_idx on public.vault_documents(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.expenses enable row level security;
alter table public.vault_documents enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "tasks_select_own" on public.tasks for select using (auth.uid() = user_id);
create policy "tasks_insert_own" on public.tasks for insert with check (auth.uid() = user_id);
create policy "tasks_update_own" on public.tasks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks for delete using (auth.uid() = user_id);

create policy "expenses_select_own" on public.expenses for select using (auth.uid() = user_id);
create policy "expenses_insert_own" on public.expenses for insert with check (auth.uid() = user_id);
create policy "expenses_update_own" on public.expenses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "expenses_delete_own" on public.expenses for delete using (auth.uid() = user_id);

create policy "vault_documents_select_own" on public.vault_documents for select using (auth.uid() = user_id);
create policy "vault_documents_insert_own" on public.vault_documents for insert with check (auth.uid() = user_id);
create policy "vault_documents_update_own" on public.vault_documents for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "vault_documents_delete_own" on public.vault_documents for delete using (auth.uid() = user_id);

-- Create a profile row automatically; do not copy email or other private metadata into public tables.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
