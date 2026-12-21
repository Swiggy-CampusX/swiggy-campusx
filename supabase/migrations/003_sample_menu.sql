insert into public.food_items
  (outlet_id, name, category, is_veg, price, availability)
select o.id, f.name, f.category, f.is_veg, f.price, f.availability
from (values
  ('Special Block', 'Bistro by Safal', 'Veg Chowmein', 'Fast food', true, 70, 'available'),
  ('Special Block', 'Bistro by Safal', 'Veg Momos', 'Snacks', true, 60, 'limited'),
  ('Special Block', 'Mayuri', 'Paneer Paratha', 'Meals', true, 70, 'available'),
  ('Special Block', 'Mayuri', 'Aloo Paratha', 'Meals', true, 50, 'available'),
  ('Special Block', 'AB Dakshin', 'Veg Thali', 'Meals', true, 100, 'out_of_stock'),
  ('Special Block', 'AB Dakshin', 'Chicken Thali', 'Meals', false, 140, 'available'),
  ('Academic Block', 'Mayuri', 'Veg Thali', 'Meals', true, 100, 'available'),
  ('Academic Block', 'Mayuri', 'Samosa', 'Snacks', true, 20, 'almost_sold_out'),
  ('Academic Block', 'Underbelly', 'Paneer Roll', 'Snacks', true, 80, 'available'),
  ('Academic Block', 'Underbelly', 'Chicken Roll', 'Snacks', false, 90, 'available')
) as f(location, outlet, name, category, is_veg, price, availability)
join public.campus_locations cl on cl.name = f.location
join public.outlets o on o.location_id = cl.id and o.name = f.outlet;