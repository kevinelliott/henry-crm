-- Henry CRM Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =====================
-- PROFILES
-- =====================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  plan text default 'free' check (plan in ('free', 'pro', 'growth')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================
-- COMPANIES
-- =====================
create table if not exists companies (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  domain text,
  industry text,
  website text,
  phone text,
  address text,
  city text,
  country text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table companies enable row level security;

create policy "Users can manage own companies"
  on companies for all using (auth.uid() = user_id);

-- =====================
-- CONTACTS
-- =====================
create table if not exists contacts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  first_name text not null,
  last_name text,
  email text,
  phone text,
  title text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table contacts enable row level security;

create policy "Users can manage own contacts"
  on contacts for all using (auth.uid() = user_id);

-- =====================
-- DEALS
-- =====================
create table if not exists deals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references contacts(id) on delete set null,
  company_id uuid references companies(id) on delete set null,
  title text not null,
  value numeric(12,2) default 0,
  stage text not null default 'Lead' check (stage in ('Lead', 'Qualified', 'Proposal', 'Won', 'Lost')),
  notes text,
  expected_close_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table deals enable row level security;

create policy "Users can manage own deals"
  on deals for all using (auth.uid() = user_id);

-- =====================
-- CONTACT NOTES
-- =====================
create table if not exists contact_notes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null references contacts(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

alter table contact_notes enable row level security;

create policy "Users can manage own contact_notes"
  on contact_notes for all using (auth.uid() = user_id);

-- =====================
-- INDEXES
-- =====================
create index if not exists contacts_user_id_idx on contacts(user_id);
create index if not exists contacts_company_id_idx on contacts(company_id);
create index if not exists companies_user_id_idx on companies(user_id);
create index if not exists deals_user_id_idx on deals(user_id);
create index if not exists deals_stage_idx on deals(stage);
create index if not exists contact_notes_contact_id_idx on contact_notes(contact_id);
