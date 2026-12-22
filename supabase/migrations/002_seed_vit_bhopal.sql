insert into public.colleges (name, coin_name)
values ('VIT Bhopal University', 'SVIGITY Coins');

insert into public.campus_locations (college_id, name)
select c.id, l.name
from public.colleges c
cross join (values
  ('Boys'' Hostel'), ('Girls'' Hostel'),
  ('Academic Block'), ('Special Block')
) as l(name)
where c.name = 'VIT Bhopal University';

insert into public.outlets (college_id, location_id, name)
select cl.college_id, cl.id, o.name
from (values
  ('Special Block', 'Bistro by Safal'),
  ('Special Block', 'Mayuri'),
  ('Special Block', 'AB Dakshin'),
  ('Academic Block', 'Mayuri'),
  ('Academic Block', 'Underbelly')
) as o(location, name)
join public.campus_locations cl on cl.name = o.location
join public.colleges c
  on c.id = cl.college_id and c.name = 'VIT Bhopal University';