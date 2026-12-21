-- Ratings (verified buyers only) and popularity figures
create table public.food_reviews (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles on delete cascade,
  food_item_id uuid not null references public.food_items on delete cascade,
  taste int not null check (taste between 1 and 5),
  quality int not null check (quality between 1 and 5),
  quantity int not null check (quantity between 1 and 5),
  value_for_money int not null check (value_for_money between 1 and 5),
  comment text check (char_length(comment) <= 300),
  created_at timestamptz not null default now(),
  unique (student_id, food_item_id)
);
create index on public.food_reviews (food_item_id);

alter table public.food_reviews enable row level security;
revoke all on public.food_reviews from anon, authenticated;
grant select on public.food_reviews to authenticated;
grant all on public.food_reviews to service_role;
create policy "read own reviews" on public.food_reviews
  for select to authenticated using (student_id = (select auth.uid()));

create function public.rate_food(
  p_item uuid, p_taste int, p_quality int, p_quantity int, p_value int,
  p_comment text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.orders o
    join public.order_items i on i.order_id = o.id
    where o.student_id = auth.uid() and i.food_item_id = p_item
      and o.status in ('collected', 'delivered')
  ) then raise exception 'You can rate only dishes you have received'; end if;

  insert into public.food_reviews
    (student_id, food_item_id, taste, quality, quantity, value_for_money, comment)
  values (auth.uid(), p_item, p_taste, p_quality, p_quantity, p_value,
          nullif(trim(p_comment), ''))
  on conflict (student_id, food_item_id) do update set
    taste = excluded.taste, quality = excluded.quality,
    quantity = excluded.quantity, value_for_money = excluded.value_for_money,
    comment = excluded.comment, created_at = now();
end;
$$;

-- Totals only, no student details.
-- hype_score = 3 x buyer-days in last 7 days + 1 x buyer-days in days 8 to 30
--              + 2 x repeat buyers
-- A buyer counts once per dish per day, and cafe owners' own orders are ignored.
create function public.food_stats()
returns table (
  food_item_id uuid, outlet_id uuid, name text,
  rating numeric, rating_count bigint,
  recent_orders bigint, repeat_buyers bigint, hype_score bigint
)
language sql stable security definer set search_path = ''
as $$
  with buys as (
    select i.food_item_id as item, o.student_id,
           (o.created_at at time zone 'Asia/Kolkata')::date as day,
           max(o.created_at) as last_at
    from public.orders o
    join public.order_items i on i.order_id = o.id
    join public.outlets t on t.id = o.outlet_id
    where o.status in ('collected', 'delivered')
      and t.owner_id is distinct from o.student_id
    group by 1, 2, 3
  ),
  popularity as (
    select item,
      count(*) filter (where last_at > now() - interval '7 days') as recent,
      count(*) filter (where last_at <= now() - interval '7 days'
                         and last_at > now() - interval '30 days') as older
    from buys group by item
  ),
  repeats as (
    select item, count(*) as buyers from (
      select item, student_id from buys group by 1, 2 having count(*) > 1
    ) r group by item
  ),
  ratings as (
    select r.food_item_id as item, count(*) as n,
      round(avg((taste + quality + quantity + value_for_money) / 4.0), 1) as avg
    from public.food_reviews r group by 1
  )
  select f.id, f.outlet_id, f.name,
    ratings.avg, coalesce(ratings.n, 0),
    coalesce(p.recent, 0), coalesce(repeats.buyers, 0),
    3 * coalesce(p.recent, 0) + coalesce(p.older, 0) + 2 * coalesce(repeats.buyers, 0)
  from public.food_items f
  left join popularity p on p.item = f.id
  left join repeats on repeats.item = f.id
  left join ratings on ratings.item = f.id
  where p.item is not null or ratings.item is not null;
$$;

revoke execute on function public.rate_food(uuid, int, int, int, int, text) from public, anon;
grant execute on function public.rate_food(uuid, int, int, int, int, text) to authenticated;
grant execute on function public.food_stats() to anon, authenticated;
