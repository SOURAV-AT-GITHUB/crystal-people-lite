-- Crystal People Lite: initial schema
-- Two tables: employees (managers are employees too) and reviews (one row per employee per month).
-- Only the Next.js server talks to the database, using the service-role / secret key.
-- RLS is enabled with no policies, so the public (anon / publishable) key can read and write nothing.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- employees
-- ---------------------------------------------------------------------------
create table public.employees (
  id          uuid primary key default gen_random_uuid(),
  username    text not null unique check (username ~ '^[a-z0-9_.-]{2,32}$'),
  name        text not null check (length(trim(name)) > 0),
  role        text not null,
  department  text not null,
  is_manager  boolean not null default false,
  manager_id  uuid references public.employees (id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint employees_not_own_manager check (manager_id is null or manager_id <> id)
);

create index employees_manager_id_idx on public.employees (manager_id);

comment on table public.employees is 'Team members. Managers are employees with is_manager = true.';
comment on column public.employees.username is 'Login handle; matches the hardcoded user list in the app.';

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
create table public.reviews (
  id                uuid primary key default gen_random_uuid(),
  employee_id       uuid not null references public.employees (id) on delete cascade,
  manager_id        uuid not null references public.employees (id) on delete restrict,
  review_month      date not null check (extract(day from review_month) = 1),
  output_quality    smallint not null check (output_quality between 1 and 5),
  attendance        smallint not null check (attendance between 1 and 5),
  teamwork          smallint not null check (teamwork between 1 and 5),
  comment           text not null check (length(trim(comment)) > 0),

  -- AI Review Coach: latest check result and what the manager did with it
  ai_check          jsonb,
  ai_check_status   text check (
                      ai_check_status in ('passed', 'edited_after_flags', 'overridden', 'unavailable')
                    ),
  ai_flags_initial  integer check (ai_flags_initial >= 0),

  -- Growth Steps for the employee, generated once and cached
  ai_growth_steps   jsonb,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint reviews_one_per_month unique (employee_id, review_month),
  constraint reviews_not_self_review check (employee_id <> manager_id)
);

create index reviews_manager_month_idx on public.reviews (manager_id, review_month desc);

comment on table public.reviews is 'One row per employee per month. review_month is always the 1st of the month.';

-- Keep updated_at current on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger reviews_set_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Access: server only
-- ---------------------------------------------------------------------------
alter table public.employees enable row level security;
alter table public.reviews   enable row level security;

revoke all on public.employees, public.reviews from anon, authenticated;
grant select, insert, update, delete on public.employees, public.reviews to service_role;
