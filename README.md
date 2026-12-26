# Best Auto Craft demo

Demo website for Best Auto Craft, a Toyota HiAce and EV van workshop in Pokhara-9.

Open `index.html` in a browser, or serve the folder (`npx http-server`). There is no build step.

- `index.html`: customer site with services, booking and job tracking
- `board.html`: workshop board; moving a van updates the customer's tracking page
- `assets/store.js`: sample content, English and Nepali text, and the mock data layer (localStorage). Replace its functions with API calls to go live.
- `assets/photos`: images from the Best Auto Craft Facebook page, compressed to WebP (`yard.jpg` is kept for link previews). Get the owner's approval before publishing.

Services and jobs are samples. The board has no login yet, and bookings never leave the browser.
