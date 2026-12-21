-- SVIGITY Coins: given only by the database when an order is completed
create table public.coin_transactions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles on delete cascade,
  order_id uuid not null references public.orders on delete cascade,
  reason text not null,
  coins int not null,
  created_at timestamptz not null default now(),
  unique (order_id, reason)
);
create index on public.coin_transactions (student_id);

alter table public.coin_transactions enable row level security;
revoke all on public.coin_transactions from anon, authenticated;
grant select on public.coin_transactions to authenticated;
grant all on public.coin_transactions to service_role;

create policy "read own coins" on public.coin_transactions
  for select to authenticated using (student_id = (select auth.uid()));

create function public.award_coins()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_first boolean;
  v_new_outlet boolean;
begin
  -- one completion at a time per student
  perform pg_advisory_xact_lock(hashtext(new.student_id::text));

  select not exists (
    select 1 from public.orders
    where student_id = new.student_id and id <> new.id
      and status in ('collected', 'delivered')
  ) into v_first;

  select not exists (
    select 1 from public.orders
    where student_id = new.student_id and id <> new.id
      and outlet_id = new.outlet_id and status in ('collected', 'delivered')
  ) into v_new_outlet;

  insert into public.coin_transactions (student_id, order_id, reason, coins)
  values (new.student_id, new.id,
          case when v_first then 'First order' else 'Repeat order' end,
          case when v_first then 10 else 5 end);

  if v_new_outlet and not v_first then
    insert into public.coin_transactions (student_id, order_id, reason, coins)
    values (new.student_id, new.id, 'Tried a new cafe', 10);
  end if;

  return new;
end;
$$;

create trigger award_coins_on_completion
  after update of status on public.orders
  for each row
  when (new.status in ('collected', 'delivered') and old.status is distinct from new.status)
  execute function public.award_coins();