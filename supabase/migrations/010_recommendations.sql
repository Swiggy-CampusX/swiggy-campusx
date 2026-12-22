-- "People who eat this also like these": rule-based, no ML.
-- 1) dishes bought by the same students who received this dish (co-buyers)
-- 2) if there are too few, fill with other available dishes of the same category
--    on the same campus (score 0, source 'similar')
-- Unavailable dishes are never suggested. Cafe owners' own orders are ignored.
create function public.also_liked(p_item uuid, p_limit int default 4)
returns table (
  food_item_id uuid, outlet_id uuid, outlet_name text, name text,
  price numeric, availability text, co_buyers bigint, source text
)
language sql stable security definer set search_path = ''
as $$
  with base as (
    select f.id, f.category, o.college_id
    from public.food_items f join public.outlets o on o.id = f.outlet_id
    where f.id = p_item
  ),
  buyers as (
    select distinct od.student_id
    from public.orders od
    join public.order_items i on i.order_id = od.id
    join public.outlets t on t.id = od.outlet_id
    where i.food_item_id = p_item
      and od.status in ('collected', 'delivered')
      and t.owner_id is distinct from od.student_id
  ),
  co as (
    select i.food_item_id as item, count(distinct od.student_id) as n
    from public.orders od
    join public.order_items i on i.order_id = od.id
    where od.student_id in (select student_id from buyers)
      and od.status in ('collected', 'delivered')
      and i.food_item_id is not null and i.food_item_id <> p_item
    group by 1
  ),
  ranked as (
    select f.id, f.outlet_id, ot.name as outlet_name, f.name, f.price,
           f.availability, coalesce(co.n, 0) as n,
           case when co.n > 0 then 'co-buyers' else 'similar' end as source
    from public.food_items f
    join public.outlets ot on ot.id = f.outlet_id
    join base b on b.college_id = ot.college_id
    left join co on co.item = f.id
    where f.id <> p_item
      and f.availability not in ('out_of_stock', 'unavailable')
      and (co.n > 0 or (b.category is not null and f.category = b.category))
  )
  select id, outlet_id, outlet_name, name, price, availability, n, source
  from ranked
  order by n desc, name
  limit least(greatest(p_limit, 1), 10);
$$;

revoke execute on function public.also_liked(uuid, int) from public;
grant execute on function public.also_liked(uuid, int) to anon, authenticated;