create extension if not exists "pgcrypto";

do $$ begin
  create type public.user_role as enum ('student', 'teacher', 'admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.access_type as enum ('entry', 'exit');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.access_status as enum ('success', 'emergency', 'failed');
exception when duplicate_object then null;
end $$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  student_id text not null unique,
  full_name text not null,
  role public.user_role not null,
  rfid_uid text unique,
  fingerprint_id text unique,
  face_dataset_path text,
  face_thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  student_id text not null,
  full_name text not null,
  role public.user_role not null,
  access_type public.access_type not null,
  status public.access_status not null,
  methods text[] not null default '{}',
  device_source text not null default 'web',
  message text,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  week_start date not null,
  used_count integer not null default 0 check (used_count >= 0),
  quota integer not null default 5 check (quota >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create index if not exists idx_users_student_id on public.users (student_id_id);
create index if not exists idx_users_role on public.users (role);
create index if not exists idx_logs_campus_created on public.access_logs (student_id_id, created_at desc);
create index if not exists idx_logs_created on public.access_logs (created_at desc);
create index if not exists idx_logs_type_status on public.access_logs (access_type, status);
create index if not exists idx_emergency_week on public.emergency_usage (week_start);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_touch_updated_at on public.users;
create trigger users_touch_updated_at
before update on public.users
for each row execute function public.touch_updated_at();

drop trigger if exists emergency_touch_updated_at on public.emergency_usage;
create trigger emergency_touch_updated_at
before update on public.emergency_usage
for each row execute function public.touch_updated_at();

insert into storage.buckets (id, name, public)
values ('face-datasets', 'face-datasets', true)
on conflict (id) do update set public = true;

alter table public.users enable row level security;
alter table public.access_logs enable row level security;
alter table public.emergency_usage enable row level security;

drop policy if exists "Allow anon read users" on public.users;
create policy "Allow anon read users" on public.users for select using (true);
drop policy if exists "Allow anon write users" on public.users;
create policy "Allow anon write users" on public.users for all using (true) with check (true);

drop policy if exists "Allow anon read logs" on public.access_logs;
create policy "Allow anon read logs" on public.access_logs for select using (true);
drop policy if exists "Allow anon write logs" on public.access_logs;
create policy "Allow anon write logs" on public.access_logs for all using (true) with check (true);

drop policy if exists "Allow anon read emergency" on public.emergency_usage;
create policy "Allow anon read emergency" on public.emergency_usage for select using (true);
drop policy if exists "Allow anon write emergency" on public.emergency_usage;
create policy "Allow anon write emergency" on public.emergency_usage for all using (true) with check (true);

drop policy if exists "Public face dataset reads" on storage.objects;
create policy "Public face dataset reads" on storage.objects for select using (bucket_id = 'face-datasets');
drop policy if exists "Public face dataset writes" on storage.objects;
create policy "Public face dataset writes" on storage.objects for insert with check (bucket_id = 'face-datasets');
drop policy if exists "Public face dataset updates" on storage.objects;
create policy "Public face dataset updates" on storage.objects for update using (bucket_id = 'face-datasets') with check (bucket_id = 'face-datasets');
drop policy if exists "Public face dataset deletes" on storage.objects;
create policy "Public face dataset deletes" on storage.objects for delete using (bucket_id = 'face-datasets');
