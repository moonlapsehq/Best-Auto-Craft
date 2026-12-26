# Best Auto Craft demo

Design prototype for Best Auto Craft, a Toyota HiAce and EV van workshop in Pokhara-9.

Open `index.html` in a browser, or serve the folder (`npx http-server`).

## Pages

- `index.html`: home, with the x-ray van ("Where is the problem?")
- `services.html` and `services/*.html`: all 14 services, one page each
- `workshop.html`, `book.html`, `track.html`, `contact.html`
- `board.html`: workshop board; moving a van updates the customer's tracking page

## Editing

The HTML pages, except `board.html`, are generated. Do not edit them by hand: change the files below, then run `node build.mjs` (no install needed).

- `assets/content.js`: services, captions and page text in English and Nepali
- `assets/store.js`: the remaining text and the mock data layer (localStorage). Replace its functions with API calls to go live.
- `build.mjs`: page layouts and the van drawing
- `assets/photos`, `assets/clips`: stills and short silent clips cut from the workshop's Facebook reels
- `assets/photos/van.webp`, `van-xray.webp`: the van shown on the home, service, booking and tracking pages, cut out and recoloured from [2017 Toyota HiAce (side), Batu City](https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_%28side%29,_Batu_City.jpg) by Alex Neman, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Both edited files carry the same licence, and the credit line under the van must stay while they are in use
- `assets/photos/car.webp`, `car-xray.webp`: the car, cut out, straightened, mirrored and recoloured from [Hyundai creta 2024 ban tieu chuan](https://commons.wikimedia.org/wiki/File:Hyundai_creta_2024_ban_tieu_chuan.jpg) by Blemo25, CC BY-SA 4.0, on the same terms as the van
- `assets/photos/cover-*.webp`: one 4:3 picture per service, named by its id, for the service cards and the van section
- `media/originals`: the full-size reels, kept out of git

## Before publishing

- Services, symptoms, steps and times are samples. Confirm them with the workshop.
- Get the owner's approval for the photos and clips: they show staff, customers' vans and number plates.
- The board has no login yet, and bookings never leave the browser.
