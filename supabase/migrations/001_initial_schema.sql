create table public.colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  coin_name text not null default 'Campus Coins'
);

create table public.campus_locations (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references public.colleges on delete cascade,
  name text not null,
  unique (college_id, name),
  unique (id, college_id)
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'student'
    check (role in ('student', 'merchant', 'delivery', 'admin')),
  college_id uuid references public.colleges,
  location_id uuid,
  check (location_id is null or college_id is not null),
  foreign key (location_id, college_id)
    references public.campus_locations (id, college_id)
);

create table public.outlets (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null,
  location_id uuid not null,
  owner_id uuid references public.profiles,
  name text not null,
  unique (location_id, name),
  foreign key (location_id, college_id)
    references public.campus_locations (id, college_id)
);

create table public.food_items (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets on delete cascade,
  name text not null,
  category text,
  is_veg boolean not null,
  price numeric(8,2) not null check (price >= 0),
  availability text not null default 'available'
    check (availability in ('available', 'limited', 'almost_sold_out',
                            'out_of_stock', 'unavailable')),
  is_sample boolean not null default true
);

-- create a profile automatically when someone signs up
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- security
alter table public.colleges enable row level security;
alter table public.campus_locations enable row level security;
alter table public.profiles enable row level security;
alter table public.outlets enable row level security;
alter table public.food_items enable row level security;

revoke all on public.colleges, public.campus_locations, public.profiles,
  public.outlets, public.food_items from anon, authenticated;

grant select on public.colleges, public.campus_locations,
  public.outlets, public.food_items to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, college_id, location_id)
  on public.profiles to authenticated;
grant all on public.colleges, public.campus_locations, public.profiles,
  public.outlets, public.food_items to service_role;

create policy "read colleges" on public.colleges for select using (true);
create policy "read locations" on public.campus_locations for select using (true);
create policy "read outlets" on public.outlets for select using (true);
create policy "read food" on public.food_items for select using (true);

create policy "read own profile" on public.profiles for select
  to authenticated using ((select auth.uid()) = id);
create policy "update own profile" on public.profiles for update
  to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);