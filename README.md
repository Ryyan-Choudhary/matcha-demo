# Chasen Matcha Bar (GA4 demo store)

A small made-up matcha store used to demo Google Analytics 4. React + TypeScript (Vite) frontend, Django backend. Orders, bookings and memberships are saved in SQLite but nothing is real.

Pages: Home, Menu, Deals, Reservations, Memberships, Your order.

## Run it locally

```bash
# Backend (port 8000)
cd backend
python -m venv .venv
.venv/Scripts/activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate        # also adds the menu and deals
python manage.py runserver

# Frontend (port 5173, in a second terminal)
cd frontend
npm install
cp .env.example .env            # add your G- Measurement ID
npm run dev
```

Open http://localhost:5173. Without a Measurement ID, every event is printed to the browser console instead.

## Set up GA4 for the demo

1. Make a new GA4 property and web stream just for this demo, so demo traffic stays out of real data.
2. In the web stream's Enhanced measurement settings, open Page views and turn off **Page changes based on browser history events**. The Google tag counts the first page of a visit, and the site sends its own `page_view` for every page change after that, so leaving this on counts those pages twice.
3. Optional: to see `membership_tier`, `seating` or `party_size` in reports, add them as event-scoped custom dimensions.
4. Mark `purchase`, `sign_up` and `reserve_table` as key events.

Add `?debug_mode=1` to any URL to see that visit in DebugView.

## Events

| Where | Event | Type |
|---|---|---|
| First page of a visit | `page_view` | Automatic, sent by the Google tag |
| Every later page change | `page_view` | Sent by the site |
| Menu loads | `view_item_list` | Recommended |
| Add to order | `add_to_cart` | Recommended |
| Deals page loads | `view_promotion` | Recommended |
| Add a deal | `select_promotion`, `add_to_cart` | Recommended |
| Lower a quantity | `remove_from_cart` | Recommended |
| Open the order page | `begin_checkout` | Recommended |
| Place a pickup order | `purchase` | Recommended |
| Join a membership | `sign_up` | Recommended |
| Book a table | `reserve_table` | Custom |

Names and emails are never sent to Analytics.

## Host it

The `Dockerfile` builds the React app and serves it from Django, so it runs as one service. On Render: create a Web Service from the repo with the Docker runtime, then set these environment variables:

- `DJANGO_SECRET_KEY`: any long random string
- `GA_MEASUREMENT_ID`: your demo stream's G- ID

Render's free plan sleeps after a while without visits, so open the site a minute before presenting. Its disk is reset on each deploy, which clears demo orders and bookings. The menu comes back on its own.

A demo link with campaign tags:

```
https://<your-site>/?utm_source=instagram&utm_medium=social&utm_campaign=winter_menu
```
