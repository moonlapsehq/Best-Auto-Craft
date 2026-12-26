import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
// Writes the site's HTML pages from assets/content.js and assets/store.js. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const here = import.meta.dirname, require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./assets/content.js'); require('./assets/store.js');
const { SERVICES, GROUPS, PHOTO, CLIP } = BAC_CONTENT, EN = BAC.T.en;
const byId = Object.fromEntries(SERVICES.map(s => [s.id, s]));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const txt = k => { if (!(k in EN)) throw new Error('No text for ' + k); return esc(EN[k]); };
const el = (tag, k, attrs = '') => `<${tag}${attrs && ' ' + attrs} data-t="${k}">${txt(k)}</${tag}>`;
// The other lines. The main number, 985-6063877, is the one on the buttons.
const MORE = ['985-6063873', '985-6063874', '985-6063875'];
const more = () => MORE.map(n => `<a href="tel:+977${n.replace('-', '')}">${n}</a>`).join(' ');
const TEL = 'tel:+9779856063877', FB = 'https://www.facebook.com/profile.php?id=61558670071279';
const MAPS = 'https://www.google.com/maps/dir/?api=1&amp;destination=28.209556%2C83.9892107';

const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  pin: icon('<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
  mail: icon('<path d="M3 5.500h18v13H3zM3 6.500l9 7 9-7"/>'),
  phone: icon('<path d="M5 3.500h4l1.700 4.600-2.300 1.700a12 12 0 0 0 5.800 5.800l1.700-2.300 4.600 1.700v4a1.500 1.500 0 0 1-1.500 1.500C10.700 20.500 3.500 13.300 3.500 5A1.500 1.500 0 0 1 5 3.500z"/>'),
  cal: icon('<path d="M4 6h16v14H4zM4 10.500h16M8 3.500V8M16 3.500V8"/>')
};

const SCHEMA = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"AutoRepair","name":"Best Auto Craft","telephone":["+977-9856063877","+977-9856063873","+977-9856063874","+977-9856063875"],"email":"bestautocraftpokhara@gmail.com","address":{"@type":"PostalAddress","streetAddress":"Prithvi Chowk, next to the Transport Office, Pokhara-9","addressLocality":"Pokhara","addressRegion":"Kaski","postalCode":"33700","addressCountry":"NP"},"geo":{"@type":"GeoCoordinates","latitude":28.209556,"longitude":83.9892107},"openingHours":"Mo-Su 00:00-23:59","sameAs":"' + FB + '"}</script>';

/* ---- shared pieces ---- */
// Changes with the file, so browsers never show an old copy after an update.
const ver = f => createHash('md5').update(readFileSync(new URL(f, import.meta.url))).digest('hex').slice(0, 8);
const photo = (r, k, lazy = true) => { const [alt, , y] = PHOTO[k]; return `<img src="${r}assets/photos/${k}.webp" alt="${esc(alt)}" width="720" height="1280" style="--y:${y}%"${lazy ? ' loading="lazy"' : ''}>`; };
const video = (r, k, auto) => {
  const v = `<video src="${r}assets/clips/${k}.mp4" poster="${r}assets/clips/${k}.webp" width="540" height="960" controls muted loop playsinline preload="none"${auto ? ' data-auto' : ''} aria-label="${esc(CLIP[k][0])}"></video>`;
  // Without JavaScript the browser's own controls stay; with it, clips show a play button until tapped.
  return auto ? v : `<div class="clip">${v}${el('button', 'playClip', 'class="play" type="button" hidden')}</div>`;
};
const shot = (r, k) => k.startsWith('clip:') ? `<figure>${video(r, k.slice(5))}${el('figcaption', 'c.' + k.slice(5))}</figure>` : `<figure>${photo(r, k)}${el('figcaption', 'p.' + k)}</figure>`;
// Where to look when a cover is cropped to a wide tile.
const AIM = { body: 12, paint: 62, glass: 40 };
const cover = (r, s) => `<img src="${r}assets/photos/cover-${s.id}.webp" alt=""${AIM[s.id] ? ` style="--y:${AIM[s.id]}%"` : ''} width="720" height="540" loading="lazy">`;
const card = (r, s) => `<a class="card" href="${r}services/${s.id}.html">${cover(r, s)}<span>${el('b', s.id + '.name')}${el('small', s.id + '.time')}</span></a>`;
const bookHref = (r, s) => `${r}book.html?` + (s.parts ? 'van=ev' : 'work=' + s.id);

function page({ file, title, titleKey, desc, nav, body, bar = true, og = 'yard.jpg' }) {
  const r = '../'.repeat(file.split('/').length - 1);
  const link = (href, k) => `<a href="${r}${href}"${nav === href ? ' aria-current="page"' : ''} data-t="${k}">${txt(k)}</a>`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} | Best Auto Craft</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0b1c44">
<!-- When the site has a domain, make og:image a full https:// address. -->
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} | Best Auto Craft">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${r}assets/photos/${og}">
${file === 'index.html' || file === 'contact.html' ? SCHEMA + '\n' : ''}<link rel="icon" href="${r}assets/photos/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wdth,wght@75..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}assets/styles.css?v=${ver('assets/styles.css')}">
<!-- Hold the first paint until the scripts have run, so a page never fades in half ready. Fetch a page when its link is pointed at. -->
<link rel="expect" href="#ready" blocking="render">
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body data-title="${titleKey}">
${el('a', 'skip', 'class="skip" href="#main"')}
<header class="head">
  <a class="brand" href="${r}index.html"><img src="${r}assets/photos/logo.webp" alt="" width="52" height="52">Best Auto Craft</a>
  <nav aria-label="Main" id="menu">
    ${link('services.html', 'navServices')}${link('workshop.html', 'navWorkshop')}${link('track.html', 'navTrack')}${link('contact.html', 'navContact')}
  </nav>
  <div class="lang" role="group" aria-label="Language"><button data-lang="en" lang="en">English</button><button data-lang="ne" lang="ne">नेपाली</button></div>
  <a class="headcall" href="${TEL}">${I.phone}985-6063877</a>
  ${el('a', 'book', `class="btn headbook" href="${r}book.html"`)}
  <button class="menubtn" aria-expanded="false" aria-controls="menu"><i></i>${el('span', 'menu')}</button>
</header>

<main id="main">
${body(r)}
</main>

<footer class="foot">
  <div class="footcall">${el('p', 'open')}<div><a class="main" href="${TEL}">985-6063877</a><p class="more">${more()}</p></div></div>
  <div class="footgrid">
    <address>${el('h2', 'contactH')}
      <p>${el('span', 'addr')}</p>
      <p><a href="mailto:bestautocraftpokhara@gmail.com">bestautocraftpokhara@gmail.com</a></p>
      <p>${el('a', 'directions', `href="${MAPS}" target="_blank" rel="noopener"`)}</p>
      <p>${el('a', 'follow', `href="${FB}" target="_blank" rel="noopener"`)}</p>
    </address>
    <nav aria-labelledby="f1">${el('h2', 'navServices', 'id="f1"')}<ul class="two">
      ${SERVICES.map(s => `<li>${el('a', s.id + '.name', `href="${r}services/${s.id}.html"`)}</li>`).join('')}
    </ul></nav>
    <nav aria-labelledby="f2">${el('h2', 'customers', 'id="f2"')}<ul>
      <li>${el('a', 'book', `href="${r}book.html"`)}</li><li>${el('a', 'navTrack', `href="${r}track.html"`)}</li><li>${el('a', 'navWorkshop', `href="${r}workshop.html"`)}</li>
    </ul></nav>
  </div>
  <div class="legal"><p>© <span id="year"></span> Best Auto Craft</p>${el('p', 'demo')}${el('a', 'staff', `href="${r}board.html"`)}</div>
</footer>
${bar ? `<div class="mobilebar"><a href="${TEL}">${I.phone}${el('span', 'callShort')}</a><a href="${r}book.html">${I.cal}${el('span', 'book')}</a></div>\n` : ''}<script src="${r}assets/content.js?v=${ver('assets/content.js')}"></script>
<script src="${r}assets/store.js?v=${ver('assets/store.js')}"></script>
<script src="${r}assets/site.js?v=${ver('assets/site.js')}"></script>
<i id="ready" hidden></i>
</body>
</html>
`;
  const out = path.join(here, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

/* ---- the van: drawn over assets/photos/van.webp, in that photo's own coordinates ----
   at: where the marker sits. inside: seen through the bodywork, so picking it switches the van to x-ray.
   view: 'front' zooms in there. Without it the whole van stays in view, as for parts found at both axles. */
// Water beads over the bodywork, some with a run below them. Same pattern on every build.
function drops(from = y => 130 + Math.max(0, 510 - y) * 1.6, to = y => 1480 - Math.max(0, 330 - y) * .6, top = 262, tall = 500, wheels = [367, 1224], gap = 127, arch = 620) {
  let n = 7, out = '';
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const y = top + rnd() * tall, left = from(y), right = to(y);
    const x = left + rnd() * (right - left), r = 1.5 + rnd() ** 3 * 5;
    if (y > arch && wheels.some(w => Math.abs(x - w) < gap)) continue;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}"/>`;
    if (r > 4 && y > top + 48 && x > left + 90) out += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}v-${(18 + rnd() * 34).toFixed(0)}"/>`;
  }
  return out;
}
const VAN = {
  engine: { at: [457, 634], view: 'front', inside: 1, d: '<path d="M404 591h112v84H404zM412 591v-20h96v20M418 571v-12h84v12M404 611h112"/><path d="M420 619v34M444 619v34M468 619v34M492 619v34M414 629h12M438 637h12M462 629h12M486 637h12"/><circle cx="390" cy="619" r="13"/><circle cx="388" cy="659" r="16"/><path d="M378 613 373 655M403 619 404 659"/><path d="M516 583h26q10 0 10 10v16"/>' },
  service: { at: [442, 701], view: 'front', inside: 1, d: '<path d="M410 679h100l-8 34H424z"/><path d="M516 679h24v30h-24zM516 687h24M522 709v7h12v-7"/><path d="M424 701h70"/><path d="M398 679V551q0 -10 10 -10"/>' },
  clutch: { at: [548, 669], view: 'front', inside: 1, d: '<path d="M520 607 552 597V719L520 709z"/><ellipse cx="552" cy="658" rx="13" ry="60"/><ellipse cx="552" cy="658" rx="8" ry="36"/><ellipse cx="552" cy="658" rx="3.500" ry="13"/>' },
  gearbox: { at: [640, 669], inside: 1, d: '<path d="M568 613 602 625H682L730 643V675L682 691H602L568 705z"/><path d="M612 625v66M628 631v54M644 629v58M660 633v50M676 631v54M602 658h128"/><path d="M650 625V583M640 583q10 -14 20 0z"/><path d="M730 651 1175 741M730 667 1175 755M978.4 691l-4 22"/><path d="M1175 727h44l12 21 -12 21h-44z"/>' },
  brakes: { at: [242, 619], inside: 1, d: '<circle cx="367" cy="750" r="52"/><circle cx="367" cy="750" r="20"/><path d="M406 716a52 52 0 0 1 0 68l16 12a72 72 0 0 0 0 -92z"/><circle cx="1224" cy="757" r="54"/><circle cx="1224" cy="757" r="38"/><path d="M234 535a34 34 0 1 1 0 68zM234 557h-28v24h28M268 569h24M292 535v60"/><path d="M212 581v70q0 16 16 16h40l50 40M228 667V791H552L1137 785 1173 769"/>' },
  suspension: { at: [1127, 705], inside: 1, d: '<path d="M1083 715Q1224 667 1365 715M1109 721Q1224 685 1339 721M1139 727Q1224 703 1309 727"/><circle cx="1083" cy="717" r="8"/><circle cx="1365" cy="717" r="8"/><path d="M1263 679V619M1253 679h20v-32h-20z"/><path d="M367 723V619M352 709l30 -12 -30 -12 30 -12 -30 -12 30 -12 -30 -12"/><path d="M312 759h110M332 727h70"/>' },
  ac: { at: [1090, 299], inside: 1, d: '<path d="M560 290H1440V308H560z"/><path d="M640 308v16h44v-16M860 308v16h44v-16M1080 308v16h44v-16M1300 308v16h44v-16"/><path d="M648 336q8 10 0 20t0 20M676 336q8 10 0 20t0 20M868 336q8 10 0 20t0 20M896 336q8 10 0 20t0 20M1088 336q8 10 0 20t0 20M1116 336q8 10 0 20t0 20M1308 336q8 10 0 20t0 20M1336 336q8 10 0 20t0 20"/><path d="M560 299H522V540M178 508h64v40h-64zM242 528H522"/>' },
  electrical: { at: [136, 600], inside: 1, d: '<path d="M113 574 158 572V630L114 626z"/><circle cx="136" cy="600" r="15"/><path d="M1498 520h20V657h-20z"/><path d="M158 600h40V518H512V556H1470V590H1498"/><path d="M552 719h70v44h-70zM564 719v-8h12v8M598 719v-8h12v8M587 719V556"/><path d="M940 556V512M1240 556V512M312 518V492"/>' },
  ev: { at: [850, 751], inside: 1, d: '<path d="M606 717H1097V777H606z"/><path d="M667 717v60M728 717v60M789 717v60M850 717v60M911 717v60M972 717v60M1033 717v60M606 747h491"/><path d="M1097 747h60"/><circle cx="1187" cy="747" r="30"/><circle cx="1187" cy="747" r="12"/><path d="M606 737H552V610H518M482 583h36v54h-36z"/>' },
  body: { at: [740, 640], d: '<path d="M531 274 527 560 533 774M916 270V774M916 543H1304V570H916M154 500V570L170 735M508 338 512 344 480 560 433 666M483 779H1106M112 627Q96 632 95 660M1496 520V712H1334M256 730A108 108 0 0 1 462 706M1121 718A116 116 0 0 1 1334 717M317 343Q440 272 520 273L1452 266"/>' },
  paint: { at: [1410, 640], d: '' },
  glass: { at: [330, 430], d: '<path class="fill" d="M233 437 280 396 299 380 322 366 344 357 376 352 486 350 491 354V360L464 467 456 475 231 498z"/><path class="fill" d="M545 356 548 351 555 349 1000 347 1434 345 1446 350 1453 360 1464 406 1470 469V494L1465 503 1458 505 1000 507 646 507 618 503 600 495 584 475 561 411z"/><path class="fill" d="M182 467 300 363 331 345 306 351 241 403 175 460z"/>' },
  tyres: { at: [1224, 829], d: '<circle cx="367" cy="747" r="91"/><circle cx="365" cy="754" r="59"/><circle cx="1224" cy="757" r="92"/><circle cx="1225" cy="762" r="59"/><circle class="tread" cx="366" cy="750" r="76"/><circle class="tread" cx="1224" cy="759" r="77"/>' },
  wash: { at: [1180, 250], d: drops() }
};
if (SERVICES.some(s => !VAN[s.id])) throw new Error('A service is missing from the van');
// The painted panels: the body outline with the glass, lamps, bumpers and wheel arches left out.
const PANELS = 'M114 570 116 545 118 526 136 498 175 460 241 403 306 351 344 328 408 294 472 265 536 249 600 240 740 236 1180 234 1384 234 1430 239 1445 251 1466 285 1488 338 1504 395 1514 470 1515 518H1498L1494 658H1508V712L1500 760 1488 766 1341 778 1334 717A116 116 0 0 0 1121 718L1106 780H483L462 706A108 108 0 0 0 256 730L252 771 136 762 107 751 98 725V697L95 678V645L98 636 112 628H158V570zM233 437 231 498 456 475 464 467 491 360V354L486 350 376 352 344 357 322 366 299 380 280 396zM545 356 561 411 584 475 600 495 618 503 646 507 1000 507 1458 505 1465 503 1470 494V469L1464 406 1453 360 1446 350 1434 345 1000 347 555 349zM186 470 190 490 212 497 230 490 231 445 226 438 200 442 190 455z';
// The car, drawn the same way over assets/photos/car.webp. Its engine sits across the bay and drives the front wheels.
const CAR = {
  engine: { at: [327, 566], view: 'front', inside: 1, d: '<path d="M262 520h130v88H262zM272 520v-18h110v18M282 502v-10h90v10M262 540h130"/><path d="M282 548v36M308 548v36M334 548v36M360 548v36M276 558h12M302 566h12M328 558h12M354 566h12"/><circle cx="246" cy="548" r="13"/><circle cx="244" cy="590" r="16"/><path d="M234 543 229 584M259 548 260 590"/>' },
  service: { at: [322, 632], view: 'front', inside: 1, d: '<path d="M266 612h122l-10 36H278z"/><path d="M394 612h24v32h-24zM394 621h24M400 644v7h12v-7"/><path d="M280 636h84"/><path d="M254 612V500q0 -9 9 -9"/>' },
  clutch: { at: [424, 566], view: 'front', inside: 1, d: '<path d="M398 524 428 514V618L398 608z"/><ellipse cx="428" cy="566" rx="12" ry="52"/><ellipse cx="428" cy="566" rx="7" ry="31"/><ellipse cx="428" cy="566" rx="3" ry="11"/>' },
  gearbox: { at: [496, 572], inside: 1, d: '<path d="M442 520 474 532H536L560 550V588L536 606H474L442 620z"/><path d="M484 532v74M500 536v66M516 532v74M532 536v66M474 569h84"/><path d="M560 578 668 612V548M658 548q10 -14 20 0z"/><path d="M474 598 356 716M486 606 368 728"/><circle cx="343" cy="729" r="26"/>' },
  brakes: { at: [512, 512], inside: 1, d: '<circle cx="343" cy="729" r="56"/><circle cx="343" cy="729" r="20"/><path d="M385 692a56 56 0 0 1 0 74l16 12a76 76 0 0 0 0 -98z"/><circle cx="1243" cy="729" r="56"/><circle cx="1243" cy="729" r="38"/><path d="M500 478a34 34 0 1 1 0 68zM500 500h-28v24h28M534 512h34M568 478v62"/><path d="M478 524v98q0 14 -14 14h-30L392 690M478 622V704H1100L1196 716"/>' },
  suspension: { at: [1243, 602], inside: 1, d: '<path d="M343 650l15 -12 -30 -12 30 -12 -30 -12 30 -12 -15 -12M343 690V650M343 578V544M324 544h38"/><path d="M1243 650l15 -12 -30 -12 30 -12 -30 -12 30 -12 -15 -12M1243 690V650M1243 578V540M1222 540h42"/><path d="M262 748h160M300 729h86M1080 716 1243 748M1080 700v32M1176 729h134"/><circle cx="262" cy="748" r="8"/><circle cx="422" cy="748" r="8"/><circle cx="1080" cy="716" r="9"/>' },
  ac: { at: [590, 492], inside: 1, d: '<path d="M552 468h76v52h-76z"/><circle cx="590" cy="494" r="18"/><path d="M152 520h16v104h-16zM156 540h8M156 560h8M156 580h8M156 600h8"/><path d="M168 536H210V508H552M168 610h52v-22"/><path d="M628 482H1020V500H628M820 482v-14h34v14M986 482v-14h34v14"/><path d="M650 452q8 -10 0 -20t0 -20M682 452q8 -10 0 -20t0 -20M828 452q8 -10 0 -20t0 -20M850 452q8 -10 0 -20t0 -20M994 452q8 -10 0 -20t0 -20M1016 452q8 -10 0 -20t0 -20"/>' },
  electrical: { at: [168, 566], inside: 1, d: '<path d="M150 548 196 538V584L150 592z"/><circle cx="172" cy="566" r="14"/><path d="M1418 497h38v62l-10 2z"/><path d="M196 560h24V488H520V690H1100V600H1400V530H1420"/><path d="M212 500h56v38h-56zM222 500v-7h10v7M248 500v-7h10v7"/><path d="M560 690V470M880 690V640M1000 690V640"/>' },
  ev: { at: [800, 716], inside: 1, d: '<path d="M520 690H1070V746H520z"/><path d="M581 690v56M642 690v56M703 690v56M764 690v56M826 690v56M887 690v56M948 690v56M1009 690v56M520 718h550"/><path d="M520 718h-40"/><circle cx="446" cy="700" r="32"/><circle cx="446" cy="700" r="12"/><path d="M1070 706h70V566h180M1320 548h36v36h-36z"/>' },
  body: { at: [700, 600], d: '<path d="M514 456 495 483 485 522 483 565 487 608 497 662 508 703M874 439 865 486 860 531 860 575 863 635 860 680 865 706M1224 398 1237 429 1230 461 1216 510 1196 560 1186 578M1411 494 1349 578M180 523 219 565 258 597M196 700A152 152 0 0 1 484 690M1090 690A156 156 0 0 1 1398 668M504 700 1080 684M430 470Q300 470 200 492"/>' },
  paint: { at: [1330, 470], d: '' },
  glass: { at: [730, 380], d: '<path class="fill" d="M614 451 613 401 670 360 724 328 750 317 880 316 865 436z"/><path class="fill" d="M918 317 1113 324 1153 335 1181 358 1208 394 1216 399 1169 415 1122 422 905 435z"/><path class="fill" d="M508 439 724 307 744 305 690 341 538 446z"/>' },
  tyres: { at: [1243, 826], d: '<circle cx="343" cy="729" r="117"/><circle cx="341" cy="734" r="83"/><circle cx="1243" cy="730" r="117"/><circle cx="1242" cy="734" r="83"/><circle class="tread" cx="343" cy="730" r="102"/><circle class="tread" cx="1243" cy="731" r="102"/>' },
  wash: { at: [1000, 300], d: drops(y => y < 455 ? 520 + (455 - y) * 1.45 : 175 - Math.min(20, (y - 455) / 6), y => 1430 - Math.max(0, 440 - y) * 1.2, 312, 380, [343, 1243], 150, 570) }
};
const CAR_PANELS = 'M138 707 136 688 140 667 145 634 146 602 147 571 162 541 177 523 191 506 204 495 217 487 249 480 293 470 342 460 401 451 455 445 496 444 535 419 588 387 652 347 690 323 724 305 746 299 768 295 811 291 912 289 983 289 1089 292 1193 296 1247 301 1278 305 1320 312 1347 318 1354 323 1358 329 1344 338 1362 358 1388 388 1414 417 1428 429 1438 441 1442 454 1449 473 1458 491 1461 528 1460 558 1465 576 1469 595 1473 607 1473 621 1472 610 1430 662 1400 666 1384 623 1359 588 1320 564 1255 557 1176 566 1122 596 1094 633 1083 676 1077 685 508 703 497 701 479 639 455 598 406 567 332 562 257 571 210 595 190 626 178 658 176 712 140 712zM479 457 496 444 724 306 744 308 908 308 1122 313 1149 318 1189 344 1224 398 1122 423 874 439 503 460zM1274 341 1343 324 1351 368 1416 417 1362 412zM1386 462 1437 448 1441 463 1392 468zM1413 494 1459 491 1460 557 1452 559z';
const RIDES = {
  hiace: { file: 'van', alt: 'Side view of a silver high-roof Toyota HiAce', parts: VAN, panels: PANELS },
  car: { file: 'car', alt: 'Side view of a white Hyundai Creta', parts: CAR, panels: CAR_PANELS }
};
const START = 'gearbox';
const spot = ([x, y]) => `left:${((x - 80) / 14.55).toFixed(2)}%;top:${((y - 215) / 6.5).toFixed(2)}%`;

// A vehicle with some parts lit. Seen through the bodywork when one of them sits inside it.
const ride = (r, kind, on, xray, hide) => {
  const { file, alt, parts, panels } = RIDES[kind], img = f => `${r}assets/photos/${f}.webp?v=${ver(`assets/photos/${f}.webp`)}`;
  const lit = s => on.includes(s.id) ? ' on' : '', view = on.length === 1 && parts[on[0]].view, lazy = hide ? ' loading="lazy"' : '';
  return `<div class="stage${xray ? ' xray' : ''}" data-ride="${kind}"${view ? ` data-view="${view}"` : ''}${hide ? ' hidden' : ''}>
    <div class="rig">
      <img class="real" src="${img(file)}" alt="${alt}" width="1455" height="650"${lazy}>
      <svg class="coat" viewBox="80 215 1455 650" aria-hidden="true"><path fill-rule="evenodd" d="${panels}"/></svg>
      <div class="ray"><img src="${img(file + '-xray')}" alt="" width="1455" height="650"${lazy}></div>
      <svg class="parts" viewBox="80 215 1455 650" aria-hidden="true">${SERVICES.map(s => `<g data-s="${s.id}" class="${parts[s.id].inside ? 'inside' : 'outside'}${lit(s)}">${parts[s.id].d}</g>`).join('')}</svg>
      <i class="beam"></i>
      ${SERVICES.map(s => `<button class="spot${lit(s)}" type="button" data-s="${s.id}"${parts[s.id].inside ? ' data-inside' : ''}${parts[s.id].view ? ` data-view="${parts[s.id].view}"` : ''} style="${spot(parts[s.id].at)}" tabindex="-1" aria-hidden="true"></button>`).join('')}
    </div>
  </div>`;
};
// Both vehicles, one shown at a time; site.js swaps them.
const van = (r, on = [], xray = on.some(id => VAN[id].inside)) => ride(r, 'hiace', on, xray) + ride(r, 'car', on, xray, true);
// The photos' licence asks for this line wherever the vehicles are shown.
const credit = () => `<p class="credit">${el('span', 'vanPhoto')} <a href="https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(side),_Batu_City.jpg" target="_blank" rel="noopener">Alex Neman</a>, <a href="https://commons.wikimedia.org/wiki/File:Hyundai_creta_2024_ban_tieu_chuan.jpg" target="_blank" rel="noopener">Blemo25</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a> ${el('span', 'vanEdited')}</p>`;

const finder = r => `<section class="finder" data-now="${START}"><div class="wrap">
  <header>${el('h2', 'finderH')}<div class="rides" role="group" aria-labelledby="ridesh">${el('span', 'vehicle', 'id="ridesh" hidden')}${el('button', 'hiace', 'type="button" data-ride="hiace" aria-pressed="true"')}${el('button', 'car', 'type="button" data-ride="car" aria-pressed="false"')}</div></header>
  <div class="viewer">${van(r, [START])}
  ${el('p', START + '.name', 'class="sub" aria-hidden="true"')}</div>
  <div class="readout" aria-live="polite">
    ${SERVICES.map(s => `<div data-s="${s.id}"${s.id === START ? '' : ' class="off"'}>
      ${cover(r, s)}
      <div>${el('h3', s.id + '.name')}${el('p', s.id + '.lead')}<p class="takes">${el('span', 'takes')} ${el('b', s.id + '.time')}</p>
      <div class="actions">${el('a', 'seeJob', `class="btn" href="${r}services/${s.id}.html"`)}${el('a', 'book', `class="btn ghost" href="${bookHref(r, s)}"`)}</div></div>
    </div>`).join('\n    ')}
  </div>
  <div class="picker">${Object.keys(GROUPS).map(g => `<div role="group" aria-labelledby="g-${g}">${el('h3', 'g.' + g, `id="g-${g}"`)}<div>${SERVICES.filter(s => s.group === g).map(s => `<button data-s="${s.id}" aria-pressed="${s.id === START}" data-t="${s.id}.name">${txt(s.id + '.name')}</button>`).join('')}</div></div>`).join('')}</div>
  ${credit()}
</div></section>`;

const unsure = r => `<section class="ask"><div class="wrap"><div>${el('h2', 'unsureH')}${el('p', 'unsureP')}</div><div class="actions">${el('a', 'bookInspect', `class="btn" href="${r}book.html"`)}${el('a', 'callNow', `class="btn ghost" href="${TEL}"`)}</div></div></section>`;
const crew = (r, more) => `<section class="crew"><div class="wrap"><div>${el('h2', 'crewH')}${el('p', 'crewP')}</div>${more ? el('a', 'knowMore', `class="textlink" href="${r}workshop.html"`) : ''}</div>
  <img src="${r}assets/photos/crew.webp" alt="Nine of the workshop team in Best Auto Craft shirts, standing in the yard" loading="lazy" width="1280" height="814"></section>`;

/* ---- pages ---- */
page({
  file: 'index.html', title: 'Toyota HiAce, car and EV repair in Pokhara', titleKey: 't_home', nav: '',
  desc: 'Toyota HiAce, car and electric vehicle repair in Pokhara-9, Kaski. Open 24 hours. Call 985-6063877 or book a visit.',
  body: r => `<section class="hero">
  <img src="assets/photos/ramp.webp" alt="A Toyota HiAce up on the blue steel ramp at Best Auto Craft" width="720" height="1280">
  <div class="wrap"><div class="herotext">${el('h1', 'h1')}${el('p', 'lead')}
    <div class="actions">${el('a', 'book', `class="btn" href="${r}book.html"`)}${el('a', 'callNow', `class="btn ghost" href="${TEL}"`)}</div>
    <ul class="where"><li>${I.pin}${el('span', 'place')}</li><li>${I.clock}${el('span', 'open')}</li></ul>
  </div></div>
</section>
${finder(r)}
<section class="recent"><div class="wrap">
  <div>${el('h2', 'recentH')}${el('p', 'recentP')}${el('a', 'seeAll', `class="textlink" href="${FB}&amp;sk=reels_tab" target="_blank" rel="noopener"`)}</div>
  <div class="reel">${['gearbox', 'paint', 'glass'].map(id => { const c = byId[id].clip; return `<figure>${video(r, c)}<figcaption>${el('a', id + '.name', `href="${r}services/${id}.html"`)}${el('span', 'c.' + c)}</figcaption></figure>`; }).join('')}</div>
</div></section>
${crew(r, true)}
<section class="ask"><div class="wrap"><div>${el('h2', 'haveH')}${el('p', 'haveP')}</div><div class="actions">${el('a', 'navTrack', `class="btn" href="${r}track.html"`)}${el('a', 'directions', `class="btn ghost" href="${MAPS}" target="_blank" rel="noopener"`)}</div></div></section>`
});

page({
  file: 'services.html', title: 'Van and car repair services', titleKey: 'navServices', nav: 'services.html',
  desc: 'Clutch, gearbox, brakes, tyres, engine, AC, electrical, body, paint, glass and car wash for Toyota HiAce, cars and electric vehicles in Pokhara.',
  body: r => `<header class="top job"><div class="wrap"><div class="jobtext">${el('h1', 'servicesH')}${el('p', 'servicesP')}</div><div class="show scan">${van(r, [], true)}${credit()}</div></div></header>
<div class="wrap groups">${Object.keys(GROUPS).map(g => `<section>${el('h2', 'g.' + g)}<div class="cards">${SERVICES.filter(s => s.group === g).map(s => card(r, s)).join('')}</div></section>`).join('\n')}</div>
${unsure(r)}`
});

for (const s of SERVICES) page({
  file: `services/${s.id}.html`, title: `${s.name[0]} for vans and cars in Pokhara`, titleKey: s.id + '.name', nav: 'services.html',
  desc: s.lead[0], og: s.img ? s.img + '.webp' : 'yard.jpg',
  body: r => `<article>
  <header class="top job"><div class="wrap">
    <div class="jobtext">
      ${el('a', 'allServices', `class="up" href="${r}services.html"`)}
      ${el('h1', s.id + '.name')}
      ${el('p', s.id + '.lead')}
      <p class="takes">${el('span', 'takes')} ${el('b', s.id + '.time')}</p>
      <div class="actions">${el('a', 'book', `class="btn" href="${bookHref(r, s)}"`)}${el('a', 'callNow', `class="btn ghost" href="${TEL}"`)}</div>
    </div>
    <div class="show scan" data-now="${s.id}">${van(r, [s.id])}${credit()}</div>
  </div></header>
  <div class="wrap detail">
    <figure>${s.clip ? video(r, s.clip, true) + el('figcaption', 'c.' + s.clip) : photo(r, s.img, false) + el('figcaption', 'p.' + s.img)}</figure>
    <div>
      <section>${el('h2', s.signsH ? s.id + '.signsH' : 'signsH')}<ul class="signs">${s.signs.map((_, i) => el('li', `${s.id}.signs.${i}`)).join('')}</ul></section>
      ${s.warn ? el('p', s.id + '.warn', 'class="warn"') : ''}
      <section>${el('h2', 'doH')}<ul class="does">${s.work.map((_, i) => el('li', `${s.id}.work.${i}`)).join('')}</ul></section>
    </div>
  </div>
  <section class="shots"><div class="wrap">${el('h2', 'jobsH')}<div class="shotrow n${s.shots.length}">${s.shots.map(k => shot(r, k)).join('')}</div></div></section>
</article>
<section class="wrap also">${el('h2', 'alsoSee')}<div class="cards">${s.also.map(id => card(r, byId[id])).join('')}</div></section>
${unsure(r)}`
});

page({
  file: 'workshop.html', title: 'The workshop in Pokhara-9', titleKey: 'navWorkshop', nav: 'workshop.html',
  desc: 'See our workshop, steel ramp and team at Prithvi Chowk, Pokhara-9. Open 24 hours.',
  body: r => `<header class="top yard"><div class="wrap"><div>${el('h1', 'workshopH')}${el('p', 'workshopP')}</div>
  <img src="assets/photos/yard.webp" alt="A row of Toyota HiAce vans parked under the workshop roof" width="960" height="432"></div></header>
<section class="recent"><div class="wrap">
  <div>${el('h2', 'videosH')}${el('a', 'seeAll', `class="textlink" href="${FB}&amp;sk=reels_tab" target="_blank" rel="noopener"`)}</div>
  <div class="reel">${['yard', 'underneath', 'spraying'].map(c => `<figure>${video(r, c)}<figcaption>${el('span', 'c.' + c)}</figcaption></figure>`).join('')}</div>
</div></section>
${crew(r)}
<section class="hero night"><img src="assets/photos/yard-night.webp" alt="Two vans in the yard at night" loading="lazy" width="1080" height="1920"><div class="wrap"><div class="herotext">${el('h2', 'nightH')}${el('p', 'nightP')}<div class="actions">${el('a', 'callNow', `class="btn" href="${TEL}"`)}</div></div></div></section>`
});

const field = (id, k, attrs, cls = '') => `<div${cls}>${el('label', k, `for="${id}"`)}<input id="${id}" ${attrs} aria-describedby="e-${id}"><p class="err" id="e-${id}"></p></div>`;
page({
  file: 'book.html', title: 'Book a visit', titleKey: 'book', nav: 'book.html', bar: false,
  desc: 'Book a time for your Toyota HiAce, car or electric vehicle at Best Auto Craft, Pokhara-9.',
  body: r => `<section class="book" id="book">
  <div class="bookside"><div>${el('h1', 'bookH')}${el('p', 'bookP')}${el('a', 'callNow', `class="textlink" href="${TEL}"`)}
    <div class="show" id="bookvan">${van(r)}<p class="sub" id="chosen" aria-live="polite"></p>${credit()}</div></div></div>
  <div class="bookform"><form id="form" novalidate>
    <fieldset>${el('legend', 'vehicle')}<div class="chips"><label><input type="radio" name="type" value="hiace" checked>${el('span', 'hiace')}</label><label><input type="radio" name="type" value="car">${el('span', 'car')}</label><label><input type="radio" name="type" value="ev">${el('span', 'ev')}</label></div></fieldset>
    <fieldset>${el('legend', 'work')}${el('p', 'workHint', 'class="hint"')}<div class="chips" id="parts"></div></fieldset>
    <fieldset>${el('legend', 'day')}<div class="chips days" id="day"></div></fieldset>
    <fieldset role="radiogroup" aria-describedby="e-slot" id="slotset">${el('legend', 'time')}<div class="chips slots" id="slot"></div><p class="err" id="e-slot"></p></fieldset>
    <div class="pair">
      ${field('plate', 'plate', 'maxlength="16" autocomplete="off"')}
      ${field('phone', 'phone', 'type="tel" inputmode="tel" maxlength="18" autocomplete="tel"')}
      ${field('name', 'name', 'maxlength="60" autocomplete="name"', ' class="full"')}
    </div>
    ${el('button', 'submit', 'class="btn"')}
  </form>
  <div id="done" tabindex="-1" hidden></div>
  <ol class="how">${[1, 2, 3].map(n => `<li>${el('h2', 'how' + n)}${el('p', `how${n}p`)}</li>`).join('')}</ol></div>
</section>`
});

page({
  file: 'track.html', title: 'Track your vehicle', titleKey: 'navTrack', nav: 'track.html',
  desc: 'Enter your booking number to check the progress of your repair.',
  body: r => `<section class="top track"><div class="wrap">
  <div class="tracktop"><div>${el('h1', 'trackH')}${el('p', 'trackP')}</div>
    <form id="trackform">${el('label', 'jobNo', 'for="jobno"')}<div><input id="jobno" value="BAC-1042" maxlength="12" autocomplete="off">${el('button', 'find', 'class="btn"')}</div></form></div>
  <div class="road" id="road"><div class="show">${van(r)}</div></div>
  <div id="result" aria-live="polite"></div>
  ${credit()}
</div></section>`
});

page({
  file: 'contact.html', title: 'Find us at Prithvi Chowk', titleKey: 'navContact', nav: 'contact.html',
  desc: 'Best Auto Craft is next to the Transport Office, Prithvi Chowk, Pokhara-9. Call 985-6063877, day or night.',
  body: () => `<section class="find">
  <div class="findtext">${el('h1', 'findH')}${el('p', 'addr', 'class="addr"')}${el('p', 'findP')}
    <ul class="reach"><li>${I.phone}<a href="${TEL}">985-6063877</a></li><li class="more">${more()}</li><li>${I.mail}<a href="mailto:bestautocraftpokhara@gmail.com">bestautocraftpokhara@gmail.com</a></li><li>${I.clock}${el('span', 'open')}</li></ul>
    <div class="actions">${el('a', 'directions', `class="btn" href="${MAPS}" target="_blank" rel="noopener"`)}${el('a', 'callNow', `class="btn ghost" href="${TEL}"`)}</div>
  </div>
  <!-- No Google listing exists for the workshop yet, so the map pins its exact coordinates. Replace the src with the workshop's own embed link once it is listed. -->
  <iframe title="Map: Best Auto Craft at Prithvi Chowk, Pokhara-9" src="https://www.google.com/maps?q=28.209556,83.9892107&amp;z=18&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
</section>`
});
console.log(`Built ${6 + SERVICES.length} pages`);
