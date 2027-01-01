# Best Auto Craft

Website and staff dashboard for Best Auto Craft, a Toyota HiAce, car and EV workshop in Pokhara-9.

Next.js (App Router), TypeScript, Node 24 and Postgres. Runs on Coolify, with its own database inside the shared Supabase.

## Run it

```
npm install
cp .env.example .env.local    # then fill in ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET
npm run dev                   # http://localhost:3000, dashboard at /admin
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## What is where

- `src/app/[lang]`: public pages. English is at the root, Nepali under `/ne`
- `src/app/admin`: dashboard
  - **Vehicles**: add vehicles by number plate and move them through the steps. Customers see the step on "Track your vehicle"
  - **Bookings**: edit, approve or reject. Approving puts the vehicle on the board
  - **Services**: description, usual time, up to 6 photos (the first is the cover) and one video for each service. Uploaded videos are made smaller (up to 1280 pixels) and their sound is removed. The logo stands in until there is a photo
- `src/content`: fixed text in English and Nepali, services, and the van drawings
- `src/lib/store.ts`: the only file that touches storage. The tables are at the top, and are made when the site starts
- `src/lib/db.ts`: the Postgres connection. In development, with no `DATABASE_URL`, a small Postgres runs inside Node
- `src/lib/seo.ts`, `faq.ts`, `src/app/sitemap.ts`, `robots.ts`, `llms.txt`: search and answer engines
- `data/`: the development database, and uploads. Not in git

A plate matches however it is typed: `GA 1 KHA 0042`, `ga-1-kha-42` and `ग १ ख ००४२` are the same vehicle. Tracking shows the plate, type, work and step, never the owner's name or phone number.

## Put it on Coolify

1. Create the database and its login inside the shared Supabase, as `postgres`. Run the lines one at a time; the last one stops the other projects' logins from connecting:

   ```sql
   CREATE ROLE best_auto_craft_owner LOGIN PASSWORD '...';
   GRANT best_auto_craft_owner TO postgres;
   CREATE DATABASE best_auto_craft OWNER best_auto_craft_owner;
   REVOKE ALL ON DATABASE best_auto_craft FROM PUBLIC;
   ```
2. Add the app from GitHub with the **Dockerfile** build pack, port 3000, connected to the same Docker network as the database.
3. Add a persistent volume at `/data`. Without it, every deploy deletes the uploaded photos and videos.
4. Set the variables from `.env.example`, except `DATA_DIR`. `SITE_URL` must also be available at build time. Until it is set, the site tells search engines to stay away.
5. Run one copy only: the uploads folder and the limits on repeated tries expect a single server.

`/api/health` answers 200 when the site can reach its database. Back up both the database and the `/data` volume.

Once the domain works, add the site to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`.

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

## Before publishing

- Services, symptoms, steps and times are samples. Confirm them with the workshop. The questions and answers on each page are built from them.
- Get the owner's approval for the photos and clips: they show staff, customers' vans and number plates.

## Photo licences

- `public/photos/van.webp`, `van-xray.webp`: cut out and recoloured from [2017 Toyota HiAce (side), Batu City](https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_%28side%29,_Batu_City.jpg) by Alex Neman, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Both edited files carry the same licence, and the credit line under the van must stay while they are in use.
- `public/photos/car.webp`, `car-xray.webp`: cut out, straightened, mirrored and recoloured from [Hyundai creta 2024 ban tieu chuan](https://commons.wikimedia.org/wiki/File:Hyundai_creta_2024_ban_tieu_chuan.jpg) by Blemo25, CC BY-SA 4.0, on the same terms.
- `media/originals`: the full-size Facebook reels, kept out of git.
