-- Mayuri (Special Block) menu, typed from a photo of the menu board (Dec 2026).
-- Run ONCE. Availability defaults to 'available' and is not real stock data.

delete from public.food_items
where is_sample and outlet_id = (
    select o.id from public.outlets o
    join public.campus_locations l on l.id = o.location_id
    where o.name = 'Mayuri' and l.name = 'Special Block'
  );

insert into public.food_items (outlet_id, name, category, is_veg, price, is_sample)
select o.id,
       trim(split_part(item, '=', 1)),
       m.category,
       true,
       split_part(item, '=', 2)::numeric,
       false
from (values
  ('Juice', 'Watermelon Juice (Seasonal)=100, Pineapple Juice=100, Mixed Fruit Juice=120, Orange Juice=100'),
  ('Shakes', 'Rose Shake (Half)=70, Rose Shake (Full)=100, Black Currant Shake (Half)=70, Black Currant Shake (Full)=100, KitKat Shake (Half)=90, KitKat Shake (Full)=130, Oreo Milk Shake (Half)=100, Oreo Milk Shake (Full)=140, Peanut Butter Shake (Half)=100, Peanut Butter Shake (Full)=140, Hazelnut Chocolate Shake (Half)=120, Hazelnut Chocolate Shake (Full)=170, Belgian Chocolate Shake (Half)=120, Belgian Chocolate Shake (Full)=170, Cold Coffee (Half)=80, Cold Coffee (Full)=110, Cold Coffee with Ice Cream (Half)=90, Cold Coffee with Ice Cream (Full)=130, Iced Cold Coffee (Half)=90, Iced Cold Coffee (Full)=120'),
  ('Mocktails', 'Mint Mojito (Half)=70, Mint Mojito (Full)=100, Blue Curacao (Half)=70, Blue Curacao (Full)=100, Pink Panther (Half)=90, Pink Panther (Full)=130, Bali Beach (Half)=90, Bali Beach (Full)=130, Cold Drink=35'),
  ('Special Beverages', 'Basil Fusion Drink=150, Bubble Tea=150'),
  ('Hot Beverages', 'Cappuccino=70, Espresso=70, Cafe Latte=70'),
  ('International Cuisine', 'Veg Noodles=110, Veg Hakka Noodles=130, Schezwan Noodles=130, Chilli Paneer=160, Arrabbiata Pasta (Red)=160, Alfredo Pasta (White)=170, Farmhouse Pizza=160, Tandoori Paneer Pizza=190, Cheese Corn Tomato Pizza=170, Quesadilla=180, Aglio e Olio Pasta=220'),
  ('Momos', 'Veg Momo=100, Veg Fried Momo=120, Veg Kurkure Momo=150, Paneer Momo=120, Paneer Fried Momo=130'),
  ('Rolls and Wraps', 'Soya Protein Roll=100, Mexican Roll=140, Paneer Makhani Roll=140'),
  ('Sandwiches', 'Veg Loaded Sandwich=110, Corn Paneer Tikka Sandwich=130, Veg Club Sandwich=140'),
  ('Burgers and Hotdogs', 'Veg Classic Burger=80, Barbeque Paneer Burger=120, Hotdog=100, Paneer Cheese Hotdog=120, UFO Burger=130'),
  ('Combos', 'Chola + Kulcha=180, Paneer + Kulcha=200, Chola + Bhatura=160, Paratha with Curd=120, Chola + Rice=120, Butter Khichdi=120, Masala Butter Khichdi=150'),
  ('Tandoori Snacks', 'Paneer Masala Tikka=180, Paneer Malai Tikka=180, Soya Masala Tikka=160, Soya Malai Tikka=160, Tandoori Platter=220'),
  ('Chaat', 'Paneer Samosa Chaat=40, Aloo Matar Tikki=80, Dahi Bhalla=80, Jodhpuri Kachori=50'),
  ('Vegetables and Dal', 'Paneer Butter Masala (Half)=150, Paneer Butter Masala (Full)=220, Kadai Paneer (Half)=170, Kadai Paneer (Full)=250, Paneer Tikka Masala (Half)=190, Paneer Tikka Masala (Full)=280, Paneer Lababdar (Half)=170, Paneer Lababdar (Full)=250, Seasonal Veg (Half)=120, Seasonal Veg (Full)=180, Dal Fry (Half)=110, Dal Fry (Full)=150, Dal Tadka (Half)=120, Dal Tadka (Full)=180, Dal Makhani (Half)=140, Dal Makhani (Full)=200'),
  ('Rice', 'Jeera Rice (Half)=90, Jeera Rice (Full)=120, Matar Rice (Half)=110, Matar Rice (Full)=150, Veg Pulao (Half)=130, Veg Pulao (Full)=180, Veg Biryani (Half)=130, Veg Biryani (Full)=180, Plain Rice (Half)=70, Plain Rice (Full)=100'),
  ('Roti', 'Tandoori Roti=30, Butter Tandoori Roti=35, Naan=40, Butter Naan=45, Butter Kulcha=50, Stuffed Kulcha=50, Garlic Naan=50')
) as m(category, items)
cross join lateral regexp_split_to_table(m.items, ',') as item
join public.outlets o on o.name = 'Mayuri'
join public.campus_locations l on l.id = o.location_id and l.name = 'Special Block';