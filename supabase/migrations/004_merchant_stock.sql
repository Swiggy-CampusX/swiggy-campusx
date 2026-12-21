grant update (availability, price) on public.food_items to authenticated;

create policy "merchant updates own food" on public.food_items
  for update to authenticated
  using (
    exists (
      select 1 from public.outlets o
      where o.id = food_items.outlet_id
        and o.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.outlets o
      where o.id = food_items.outlet_id
        and o.owner_id = (select auth.uid())
    )
  );