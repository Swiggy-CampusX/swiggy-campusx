-- AB Dakshin menu, typed from a photo of the printed menu (Dec 2026).
-- Run ONCE. Availability defaults to 'available' and is not real stock data.

delete from public.food_items
where is_sample
  and outlet_id = (select id from public.outlets where name = 'AB Dakshin');

insert into public.food_items (outlet_id, name, category, is_veg, price, is_sample)
select o.id,
       trim(split_part(item, '=', 1)),
       m.category,
       m.is_veg,
       split_part(item, '=', 2)::numeric,
       false
from (values
  ('Starters', true, 'Chilli Paneer=200, Gobi Manchurian=150, Dragon Paneer=200, Paneer Manchurian=200, Paneer 65=200, Mushroom Manchurian=230, Mushroom Chilli=230'),
  ('Dosa', true, 'Ghee Roast=100, Masala Roast=110, Mysore Roast=120, Onion Roast=110, Paneer Roast=140, Plain Roast=90, Kal Dosa (1 pc)=70, Ghee Uthappam=100, Onion Uthappam=100, Veg Uthappam=100'),
  ('Spring Roll', true, 'Paneer Spring Roll=90'),
  ('Spring Roll', false, 'Chicken Spring Roll=120'),
  ('Chaat', true, 'Plain Samosa=20, Samosa Chaat=60, Ragada Chaat=60, Dal Pakwan Chaat=65, Papdi Chaat=70, Peanut Masala Bhel=70, Masala Bhel=70, French Fries=120, Cheese Balls=120'),
  ('Roti', true, 'Plain Tandoori Roti=40, Butter Tandoori Roti=50, Plain Kulcha=70, Paneer Kulcha=90, Butter Plain Kulcha=90, Plain Naan=40, Butter Naan=55'),
  ('Parotta', true, 'Plain Parotta (2 pcs)=80, Veg Kulcha Parotta=150, Paneer Stuffed Parotta=175, Aloo Stuffed Parotta=150'),
  ('Parotta', false, 'Egg Kothu Parotta=150, Chicken Kothu Parotta=180, Chicken Chilli Parotta=180, Chicken Stuffed Parotta=180'),
  ('Tikka and Tandoori', true, 'Paneer Tikka=220, Paneer Malai Tikka=220, Paneer Hariyali Tikka=210'),
  ('Tikka and Tandoori', false, 'Chicken Malai Tikka=250, Chicken Tikka=230, Chicken Hariyali Tikka=250, Tandoori Chicken (Quarter)=180, Tandoori Chicken (Half)=350, Tandoori Chicken (Full)=650'),
  ('Chinese', false, 'Dragon Chicken=250, Chicken 65=250, Chicken Manchurian=250, Chilli Chicken=250'),
  ('Biryani', true, 'Veg Biryani=150, Mushroom Biryani=180'),
  ('Biryani', false, 'Egg Biryani=180, Chicken Biryani=220'),
  ('Bakery', true, 'Honey Bun=50, Veg Hot Dog=50, Paneer Hot Dog=60, Red Velvet Pastry=125, Black Forest Pastry=125, White Forest Pastry=125, Donut=50, Brownie Cake=110, Cheese Cake=150, Chocolate Lava Cake=80, Chocolate Cake=70, Paneer Puff=60, Veg Puff=40, Birthday Cake=600, Cream Bun=50'),
  ('Bakery', false, 'Egg Puff=50'),
  ('Pasta', true, 'Cheese Pasta=160, White Sauce Pasta=150, Pink Sauce Pasta=150, Red Sauce Pasta=150'),
  ('Pasta', false, 'Chicken Pink Sauce Pasta=180, Chicken Red Sauce Pasta=180, Chicken White Sauce Pasta=180, Chicken Sauce Cheese Pasta=200'),
  ('Beverages', true, 'Plain Tea=20, Masala Tea=25, Ginger Tea=25, Cardamom Tea=25, Coffee=25'),
  ('Fresh Juice', true, 'Lemon Juice=60, Mosambi Juice=110, Orange Juice=100, Apple Juice=120, Mango Juice=110, Grape Juice=110, Papaya Juice=80, Pineapple Juice=110, Watermelon Juice=90, Muskmelon Juice=115, Pomegranate Juice=130'),
  ('Shakes', true, 'Banana Shake=140, Vanilla Shake=130, Chocolate Shake=150, Black Berry Shake=150, Blue Berry Shake=150, Strawberry Shake=150, Mango Shake=165, Pista Shake=150, Butter Scotch Shake=140, Apple Shake=150'),
  ('Veg Gravy', true, 'Butter Paneer Masala=200, Paneer Tikka Masala=230, Kadai Paneer=220, Kadai Veg=185, Paneer Bhurji=150'),
  ('Non-Veg Gravy', false, 'Butter Chicken Masala=250, Kadai Chicken=250, Chicken Chettinad=250, Pepper Chicken=250, Chicken Tikka Masala=270, Tawa Chicken=250, Boiled Chicken (250 g)=200'),
  ('Rice and Noodles', true, 'Veg Fried Rice=130, Veg Schezwan Fried Rice=150, Paneer Fried Rice=170, Veg Fried Noodles=130, Veg Schezwan Noodles=150, Paneer Noodles=170'),
  ('Rice and Noodles', false, 'Egg Noodles=150, Egg Schezwan Fried Noodles=160, Chicken Fried Noodles=180, Egg Fried Rice=150, Egg Schezwan Fried Rice=160, Chicken Fried Rice=180, Chicken Schezwan Fried Noodles=190, Chicken Schezwan Fried Rice=190'),
  ('Egg', false, 'Boiled Egg=20')
) as m(category, is_veg, items)
cross join lateral regexp_split_to_table(m.items, ',') as item
join public.outlets o on o.name = 'AB Dakshin';