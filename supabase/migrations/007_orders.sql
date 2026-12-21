create table public.orders (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles,
  outlet_id uuid not null references public.outlets,
  status text not null default 'placed' check (status in ('placed','accepted',
    'preparing','ready','collected','picked_up','out_for_delivery',
    'delivered','rejected','cancelled')),
  fulfilment text not null check (fulfilment in ('pickup','delivery')),
  delivery_location_id uuid references public.campus_locations,
  delivery_fee numeric(8,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_status text not null default 'simulated_paid',
  scheduled_for timestamptz,
  reject_reason text,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  food_item_id uuid references public.food_items on delete set null,
  name text not null,
  price numeric(8,2) not null,
  quantity int not null check (quantity between 1 and 20)
);

create index on public.orders (student_id);
create index on public.orders (outlet_id, status);
create index on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
grant all on public.orders, public.order_items to service_role;

create policy "student or outlet owner reads order" on public.orders
  for select to authenticated using (
    student_id = (select auth.uid())
    or exists (select 1 from public.outlets o
               where o.id = orders.outlet_id and o.owner_id = (select auth.uid()))
  );

create policy "read items of visible orders" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o where o.id = order_items.order_id)
  );

-- students place orders only through this function; prices come from the database
create function public.place_order(
  p_outlet uuid,
  p_items jsonb,               -- [{"id": "...", "qty": 2}]
  p_fulfilment text,
  p_location uuid default null,
  p_scheduled timestamptz default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order uuid;
  v_wanted int;
  v_added int;
  v_fee numeric := 0;
begin
  if v_user is null then raise exception 'Please log in'; end if;
  if coalesce(jsonb_array_length(p_items), 0) = 0 then
    raise exception 'Cart is empty';
  end if;
  if p_scheduled is not null
     and (p_scheduled < now() or p_scheduled > now() + interval '24 hours') then
    raise exception 'Pick a time within the next 24 hours';
  end if;
  if p_fulfilment = 'delivery' then
    if not exists (
      select 1 from public.campus_locations l
      join public.outlets o on o.college_id = l.college_id
      where l.id = p_location and o.id = p_outlet
    ) then raise exception 'Choose a delivery location on this campus'; end if;
    v_fee := 20;  -- sample delivery fee
  end if;

  insert into public.orders
    (student_id, outlet_id, fulfilment, delivery_location_id, delivery_fee, scheduled_for)
  values (v_user, p_outlet, p_fulfilment,
          case when p_fulfilment = 'delivery' then p_location end, v_fee, p_scheduled)
  returning id into v_order;

  select count(distinct e ->> 'id') into v_wanted
  from jsonb_array_elements(p_items) e;

  insert into public.order_items (order_id, food_item_id, name, price, quantity)
  select v_order, f.id, f.name, f.price, sum((e ->> 'qty')::int)
  from jsonb_array_elements(p_items) e
  join public.food_items f on f.id = (e ->> 'id')::uuid
  where f.outlet_id = p_outlet
    and f.availability not in ('out_of_stock', 'unavailable')
  group by f.id, f.name, f.price;
  get diagnostics v_added = row_count;

  if v_added <> v_wanted then
    raise exception 'Some items are not available at this outlet';
  end if;

  update public.orders
  set total = v_fee + (select sum(price * quantity)
                       from public.order_items where order_id = v_order)
  where id = v_order;

  return v_order;
end;
$$;

-- status changes follow fixed paths for pickup and delivery
create function public.update_order_status(
  p_order uuid, p_status text, p_reason text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v public.orders;
  v_is_owner boolean;
  v_ok boolean;
begin
  select * into v from public.orders where id = p_order for update;
  if not found then raise exception 'Order not found'; end if;

  select exists (select 1 from public.outlets
                 where id = v.outlet_id and owner_id = auth.uid())
  into v_is_owner;

  if p_status = 'cancelled' then
    v_ok := v.student_id = auth.uid() and v.status = 'placed';
  else
    v_ok := v_is_owner and (
         (v.status = 'placed'    and p_status in ('accepted', 'rejected'))
      or (v.status = 'accepted'  and p_status = 'preparing')
      or (v.status = 'preparing' and p_status = 'ready')
      or (v.status = 'ready' and v.fulfilment = 'pickup'   and p_status = 'collected')
      or (v.status = 'ready' and v.fulfilment = 'delivery' and p_status = 'picked_up')
      or (v.status = 'picked_up' and p_status = 'out_for_delivery')
      or (v.status = 'out_for_delivery' and p_status = 'delivered')
    );
  end if;

  if v_ok is not true then raise exception 'This status change is not allowed'; end if;

  update public.orders
  set status = p_status,
      reject_reason = case when p_status = 'rejected' then p_reason end
  where id = p_order;
end;
$$;

revoke execute on function public.place_order(uuid, jsonb, text, uuid, timestamptz) from public, anon;
revoke execute on function public.update_order_status(uuid, text, text) from public, anon;
grant execute on function public.place_order(uuid, jsonb, text, uuid, timestamptz) to authenticated;
grant execute on function public.update_order_status(uuid, text, text) to authenticated;