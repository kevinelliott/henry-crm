-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  plan text not null default 'free',
  api_key text unique default concat('hcrm_', replace(gen_random_uuid()::text, '-', '')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Companies table
create table if not exists companies (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  domain text,
  industry text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table companies enable row level security;
create policy "Users can manage own companies" on companies for all using (auth.uid() = user_id);

-- Contacts table
create table if not exists contacts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  full_name text not null,
  email text,
  phone text,
  company_id uuid references companies(id) on delete set null,
  tags text[] default '{}',
  status text default 'active',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table contacts enable row level security;
create policy "Users can manage own contacts" on contacts for all using (auth.uid() = user_id);

-- Deals table
create table if not exists deals (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  value numeric default 0,
  stage text not null default 'lead' check (stage in ('lead', 'qualified', 'proposal', 'won', 'lost')),
  contact_id uuid references contacts(id) on delete set null,
  company_id uuid references companies(id) on delete set null,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table deals enable row level security;
create policy "Users can manage own deals" on deals for all using (auth.uid() = user_id);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at trigger function
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at before update on profiles for each row execute procedure update_updated_at_column();
create trigger update_companies_updated_at before update on companies for each row execute procedure update_updated_at_column();
create trigger update_contacts_updated_at before update on contacts for each row execute procedure update_updated_at_column();
create trigger update_deals_updated_at before update on deals for each row execute procedure update_updated_at_column();
