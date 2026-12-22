# Swiggy CampusX

**Every Cafe. Every Craving. Every Campus.**

A campus food discovery, preordering and delivery platform, built for the Swiggy Food for Thought 2.0 hackathon. The pilot campus is **VIT Bhopal University**, and the design supports many colleges.

**Live demo:** https://swiggy-campusx.vercel.app

## The problem

At VIT Bhopal, students walk to cafes spread across campus, queue at the counter, and often find their dish is unavailable. There is no single place to check what is available, compare dishes, or order ahead between classes.

## What CampusX does

One app for all participating cafes (Special Block: Bistro by Safal, Mayuri, AB Dakshin. Academic Block: Mayuri, Underbelly), with a dashboard for each cafe.

### Working in the prototype

- **Student accounts:** sign up, log in, choose campus location
- **Cafe discovery:** cafes grouped by campus location, with live "available now" counts
- **Menus:** search, category and veg / non-veg filters, five availability levels per dish
- **Preordering:** cart, pickup or hostel / campus delivery, optional scheduled time
- **Order tracking:** separate status paths for pickup and delivery, live updates
- **SVIGITY Coins:** earned automatically on the server when an order is completed (10 for a first order, 5 for a repeat, 10 for trying a new cafe)
- **Dish ratings:** taste, quality, quantity and value, only from students who received the dish
- **Hype Meter and Trending:** based on recent completed orders, weighted towards the last 7 days
- **Most Reordered:** dishes the same student has received on different days
- **People also like:** dishes bought by the same students, falling back to similar dishes in the same category
- **Merchant dashboard:** incoming orders, accept / reject with reason, status updates, stock control per dish

### Simulated or sample (clearly labelled in the app)

- **Payment is simulated.** No real payment is taken.
- **The ₹20 delivery fee is a sample value**, not a validated price.
- **Trending is based on prototype test orders**, not real campus data.
- **Menus:** Mayuri (Special Block) and AB Dakshin were typed from photos of the printed menus and may contain errors. Other cafes use sample dishes tagged "Sample data".
- **Ratings and order history** come from test accounts.

### Planned, not built yet

Delivery partner dashboard and batching, group ordering, demand forecasting, campus map, spending coins at checkout, value-for-money scoring (designed, not enabled), menu editing and an admin dashboard.

## How the key features work

| Feature | Approach |
|---|---|
| Order prices | Taken from the database by `place_order()`, never from the browser |
| Order status | Fixed paths enforced in `update_order_status()`; delivery orders never pass through "collected" |
| Coins | Database trigger on completion; students can read but never write them |
| Ratings | `rate_food()` checks the student actually received the dish |
| Hype score | 3 x recent buyer-days + older buyer-days + 2 x repeat buyers, counted once per student per dish per day, cafe owners' own orders ignored |
| Recommendations | Rule-based (co-buyers, then same category); no machine learning |

## Tech stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Row Level Security), deployed on Vercel.

## Run it locally

```bash
git clone https://github.com/Swiggy-CampusX/swiggy-campusx.git
cd swiggy-campusx
npm install
cp .env.example .env.local
```

Fill `.env.local` with your own Supabase project values:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

`SUPABASE_SECRET_KEY` is listed in `.env.example` but the app does not use it. Leave it blank, and never commit real keys.

Then create the database by running the files in `supabase/migrations/` in order in the Supabase SQL Editor, and start the app:

```bash
npm run dev
```

Open http://localhost:3000.

## Database

Migrations in `supabase/migrations/`:

| File | Purpose |
|---|---|
| `001` | Colleges, campus locations, profiles, outlets, food items, security rules |
| `002` | VIT Bhopal, its four locations and five outlets |
| `003` | Sample menu |
| `004` | Merchants can update stock and price for their own outlet only |
| `005`, `006` | AB Dakshin and Mayuri (Special Block) menus |
| `007` | Orders, order items, `place_order()`, `update_order_status()` |
| `008` | SVIGITY Coins |
| `009` | Ratings, `rate_food()`, `food_stats()` |
| `010` | `also_liked()` recommendations |

Row Level Security is on for every table. Students can read cafes and menus, read only their own orders and coins, and update only their own name and campus location. Merchants can change only price and availability for the outlet they own.

## Project structure

```
src/app/            pages: home, outlet menu, orders, rewards, profile, login, merchant
src/components/     shared UI such as navigation
src/lib/supabase/   browser and server database clients
src/proxy.ts        keeps the login session fresh
supabase/migrations database setup, in order
```

## Demo accounts

| Role | Email |
|---|---|
| Student | `student@campusx.test` |
| Merchant (owns Mayuri, Special Block) | `merchant@campusx.test` |

Passwords are shared with the judges separately.

## Team

Built by the Swiggy-CampusX team for Swiggy Food for Thought 2.0.
