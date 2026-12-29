# Best Auto Craft

Website and staff dashboard for Best Auto Craft, a Toyota HiAce, car and EV workshop in Pokhara-9.

Next.js (App Router), TypeScript and Node 24. Data is in SQLite for now and moves to Supabase in phase 2.

## Run it

```
npm install
cp .env.example .env.local    # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm run dev                   # http://localhost:3000, dashboard at /admin
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## What is where

- `src/app/[lang]`: public pages. English is at the root, Nepali under `/ne`
- `src/app/admin`: dashboard
  - **Vehicles**: add vehicles by number plate and move them through the steps. Customers see the step on "Track your vehicle"
  - **Bookings**: edit, approve or reject. Approving puts the vehicle on the board
  - **Services**: description, up to 6 photos (one is the cover) and one video for each service
- `src/content`: fixed text in English and Nepali, services, and the van drawings
- `src/lib/store.ts`: the only file that touches storage
- `src/lib/seo.ts`, `faq.ts`, `src/app/sitemap.ts`, `robots.ts`, `llms.txt`: search and answer engines
- `data/`: the live database and uploads. Not in git: **back it up**

A plate matches however it is typed: `GA 1 KHA 0042`, `ga-1-kha-42` and `ग १ ख ००४२` are the same vehicle. Tracking shows the plate, type, work and step, never the owner's name or phone number.

## Put it on a server

1. Node 24 or newer. Copy `.env.example` to `.env.production.local` and fill it in, including `SITE_URL`. Until `SITE_URL` is set, the site tells search engines to stay away.
2. `npm ci && npm run build && npm start`, kept running by systemd or pm2. Run one copy only: SQLite and the limits on repeated tries expect a single server.
3. nginx in front, with HTTPS (staff sign-in needs it):

   ```
   client_max_body_size 60m;
   location / {
     proxy_pass http://127.0.0.1:3000;
     proxy_set_header Host $host;
     proxy_set_header X-Real-IP $remote_addr;
     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
     proxy_set_header X-Forwarded-Proto $scheme;
   }
   ```
4. Add the site to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`.

## WhatsApp

Every booking is saved in the dashboard. Without any setup, the customer also gets a "Send booking on WhatsApp" button that opens a ready-written message to `WHATSAPP_ADMIN_NUMBER`.

To send bookings by themselves, set up the WhatsApp Cloud API at developers.facebook.com, fill in the `WHATSAPP_` settings, and get a template approved with this body:

```
New booking #{{1}}
Vehicle: {{2}}
Work: {{3}}
Time: {{4}}
Customer: {{5}}
Approve it here: {{6}}
```

The dashboard shows whether each message was sent. The Cloud API sends from its own number, which must be different from the one that receives.

## Phase 2: Supabase

Write the functions exported by `src/lib/store.ts` against Supabase (Postgres for the tables, Storage for the uploads); they are already async. The tables are at the top of that file. `src/lib/auth.ts` can move to Supabase Auth at the same time.

## Before publishing

- Services, symptoms, steps and times are samples. Confirm them with the workshop. The questions and answers on each page are built from them.
- Get the owner's approval for the photos and clips: they show staff, customers' vans and number plates.

## Photo licences

- `public/photos/van.webp`, `van-xray.webp`: cut out and recoloured from [2017 Toyota HiAce (side), Batu City](https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_%28side%29,_Batu_City.jpg) by Alex Neman, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Both edited files carry the same licence, and the credit line under the van must stay while they are in use.
- `public/photos/car.webp`, `car-xray.webp`: cut out, straightened, mirrored and recoloured from [Hyundai creta 2024 ban tieu chuan](https://commons.wikimedia.org/wiki/File:Hyundai_creta_2024_ban_tieu_chuan.jpg) by Blemo25, CC BY-SA 4.0, on the same terms.
- `media/originals`: the full-size Facebook reels, kept out of git.
