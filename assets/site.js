(function () {
  const $ = s => document.querySelector(s);
  const { PARTS, T, esc } = BAC;
  let lang = BAC.lang, picked = new Set(), errors = {}, tracked = new URLSearchParams(location.search).get('job') || 'BAC-1042', lastJob = null;
  let day = BAC.iso(BAC.dayFrom(1)), slot = '';
  const t = k => T[lang][k];
  const type = () => $('[name=type]:checked').value;
  const taken = s => BAC.jobs().filter(j => j.date === day && j.slot === s).length >= BAC.CAPACITY;

  // Show the van or the car. The last one picked is remembered while the visitor moves around the site.
  const show = (box, kind) => box.querySelectorAll('.stage').forEach(n => { n.hidden = n.dataset.ride !== (kind === 'car' ? 'car' : 'hiace'); });
  const mine = kind => { try { if (kind) sessionStorage.setItem('bac-ride', kind); return sessionStorage.getItem('bac-ride') || 'hiace'; } catch (e) { return kind || 'hiace'; } };
  // Light the given services on a vehicle. It turns to x-ray when one of them is inside the bodywork.
  const light = (box, ids, xray) => {
    box.querySelectorAll('.parts g, .spot').forEach(n => n.classList.toggle('on', ids.includes(n.dataset.s)));
    box.querySelectorAll('.stage').forEach(n => n.classList.toggle('xray', xray ?? ids.some(id => n.querySelector(`.spot[data-s=${id}]`).matches('[data-inside]'))));
    box.classList.toggle('painted', ids.includes('paint'));
    box.classList.toggle('electric', ids.includes('ev'));
  };
  // Battery, motor and charging are one drawing on the van.
  const drawn = parts => [...new Set(parts.map(p => $(`.stage .spot[data-s=${p}]`) ? p : 'ev'))];

  function drawForm() {
    const at = document.activeElement, back = at && at.name && at.closest('#parts,#day,#slot') && `#form [name=${at.name}][value="${at.value}"]`;
    if (slot && taken(slot)) slot = '';
    $('#parts').innerHTML = Object.keys(PARTS).filter(k => PARTS[k].on.includes(type())).map(k => `<label><input type="checkbox" name="part" value="${k}" ${picked.has(k) ? 'checked' : ''}><span>${esc(PARTS[k][lang][0])}</span></label>`).join('');
    $('#day').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => { const d = BAC.iso(BAC.dayFrom(n)), [, week, date] = BAC.date(d, lang).match(/^(\S+?),? (.+)$/); return `<label><input type="radio" name="day" value="${d}" ${d === day ? 'checked' : ''}><span><b>${esc(week)}</b> ${esc(date)}</span></label>`; }).join('');
    $('#slot').innerHTML = BAC.SLOTS.map(s => `<label><input type="radio" name="slot" value="${s}" ${taken(s) ? 'disabled' : ''} ${s === slot ? 'checked' : ''}><span>${esc(BAC.time(s, lang))}${taken(s) ? ` (${esc(t('full'))})` : ''}</span></label>`).join('');
    if (back && $(back)) $(back).focus();
    light($('#bookvan'), drawn([...picked]));
    $('#bookvan').dataset.type = type();
    show($('#bookvan'), type() === 'ev' ? mine() : type());
    $('#chosen').textContent = [...picked].map(k => PARTS[k][lang][0]).join(', ') || t('inspect');
    [['plate', 'ePlate'], ['slot', 'eTime'], ['name', 'eName'], ['phone', 'ePhone']].forEach(([f, k]) => {
      $('#e-' + f).textContent = errors[f] ? t(k) : '';
      $(f === 'slot' ? '#slotset' : '#' + f).setAttribute('aria-invalid', !!errors[f]);
    });
    $('#bookvan').inert = !!lastJob; $('#form').hidden = !!lastJob; $('#done').hidden = !lastJob;
    if (lastJob) $('#done').innerHTML = `<h2>${esc(t('booked'))}</h2><p class="jobid">${esc(lastJob.id)}</p><p><span class="tag">${esc(lastJob.plate)}</span></p><p>${esc(BAC.date(lastJob.date, lang))}, ${esc(BAC.time(lastJob.slot, lang))}</p><p>${esc(t('keep'))}</p><div class="actions"><a class="btn" href="track.html?job=${encodeURIComponent(lastJob.id)}">${esc(t('trackThis'))}</a><button class="btn ghost" id="again">${esc(t('another'))}</button></div>`;
  }

  function drawTrack() {
    const j = BAC.find(tracked);
    $('#road').hidden = !j;
    if (j) {
      const open = j.stage === 1 || j.stage === 2; // the work is going on inside, so show what is being worked on
      $('#road').style.setProperty('--at', j.stage);
      show($('#road'), j.type);
      light($('#road .show'), open ? drawn(j.parts) : [], open);
    }
    $('#result').innerHTML = !j ? `<p class="missing">${esc(t('notFound'))}</p>`
      : `<ol class="steps">${t('stages').map((s, i) => `<li class="${i < j.stage ? 'past' : i === j.stage ? 'now' : ''}" ${i === j.stage ? 'aria-current="step"' : ''}>${esc(s)}</li>`).join('')}</ol>
         <div class="status"><p class="jobline"><b class="tag">${esc(j.plate)}</b> ${(j.parts.length ? j.parts.map(p => PARTS[p][lang][0]) : [t('inspect')]).map(esc).join(', ')}</p>
         <p class="say">${esc(t('stageSay')[j.stage])}</p></div>`;
  }

  function all() {
    BAC.paintText(lang);
    $('#year').textContent = BAC.num(new Date().getFullYear(), lang);
    if ($('#form')) drawForm();
    if ($('#result')) drawTrack();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang],#again');
    if (!b) return;
    if (b.dataset.lang) { lang = BAC.lang = b.dataset.lang; all(); }
    else { lastJob = null; picked.clear(); slot = ''; $('#form').reset(); drawForm(); $('#plate').focus(); }
  });

  if ($('#form')) {
    // book.html?work=clutch or ?van=ev arrives with the right van and job already chosen.
    const q = new URLSearchParams(location.search);
    const kind = q.get('van') === 'ev' ? 'ev' : mine();
    $(`[name=type][value=${kind}]`).checked = true;
    if (PARTS[q.get('work')]) picked.add(q.get('work'));
  $('#form').addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'type') { if (type() !== 'ev') mine(type()); picked = new Set([...picked].filter(k => PARTS[k].on.includes(type()))); drawForm(); }
    else if (el.type === 'checkbox') { el.checked ? picked.add(el.value) : picked.delete(el.value); drawForm(); }
    else if (el.name === 'day') { day = el.value; drawForm(); }
    else if (el.name === 'slot') { slot = el.value; if (slot) errors.slot = false; drawForm(); }
  });
  // The dots on the van tick the same boxes. Electric parts share one dot, so it starts with the battery.
  $('#bookvan').addEventListener('click', e => {
    const b = e.target.closest('.spot'); if (!b) return;
    const box = $(`#parts [value=${b.dataset.s === 'ev' ? 'battery' : b.dataset.s}]`);
    if (box) box.click();
  });
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const plate = $('#plate').value.trim().toUpperCase(), name = $('#name').value.trim();
    const phone = $('#phone').value.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/\D/g, '').replace(/^977(?=\d{10}$)/, '');
    errors = { slot: !slot || taken(slot), plate: !/[0-9०-९]/.test(plate), phone: !/^9\d{9}$/.test(phone), name: !name };
    const bad = Object.keys(errors).find(k => errors[k]);
    if (bad) { drawForm(); (bad === 'slot' ? $('#slot input:not(:disabled)') || $('#day :checked') : $('#' + bad)).focus(); return; }
    lastJob = BAC.add({ plate, name, type: type(), parts: [...picked], date: day, slot }); // the demo does not keep phone numbers
    drawForm(); $('#done').focus();
  });
  }
  if ($('#trackform')) $('#jobno').value = tracked;
  if ($('#trackform')) $('#trackform').addEventListener('submit', e => { e.preventDefault(); const v = $('#jobno').value.trim().toUpperCase(); tracked = /^\d+$/.test(v) ? 'BAC-' + v : v; drawTrack(); });
  window.addEventListener('storage', e => { if (e.key === BAC.KEY) { if ($('#form')) drawForm(); if ($('#result')) drawTrack(); } });
  // Phone and tablet menu.
  const menuBtn = $('.menubtn'), head = $('.head');
  const setMenu = open => { head.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!head.classList.contains('open')));
  document.addEventListener('click', e => { if (!e.target.closest('.menubtn') && (!e.target.closest('#menu') || e.target.closest('#menu a'))) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  // Van finder: picking a part lights it up, and parts behind the bodywork switch the van to x-ray.
  const finder = $('.finder');
  if (finder) {
    const stages = [...finder.querySelectorAll('.stage')], stage = () => stages.find(n => !n.hidden);
    // The subtitle under the van names the picked part, or the one being pointed at.
    const sub = finder.querySelector('.sub'), name = id => { sub.dataset.t = id + '.name'; sub.textContent = t(id + '.name'); };
    const pick = id => {
      finder.dataset.now = id;
      name(id);
      finder.querySelectorAll('.parts g, .spot').forEach(n => n.classList.toggle('on', n.dataset.s === id));
      finder.querySelectorAll('.picker button').forEach(n => n.setAttribute('aria-pressed', n.dataset.s === id));
      finder.querySelectorAll('.readout > div').forEach(n => { n.classList.toggle('off', n.dataset.s !== id); });
      stages.forEach(n => {
        const at = n.querySelector(`.spot[data-s=${id}]`);
        n.classList.toggle('xray', 'inside' in at.dataset);
        n.dataset.view = at.dataset.view || 'whole';
      });
    };
    const choose = kind => {
      show(finder, kind);
      finder.querySelectorAll('.rides button').forEach(n => n.setAttribute('aria-pressed', n.dataset.ride === kind));
    };
    choose(mine());
    finder.querySelector('.rides').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(mine(b.dataset.ride)); });
    // Have the other vehicle's pictures ready before it is asked for.
    window.addEventListener('load', () => stages.forEach(n => n.querySelectorAll('img').forEach(i => { i.loading = 'eager'; })));
    finder.querySelectorAll('.spot').forEach(b => {
      b.addEventListener('mouseenter', () => name(b.dataset.s));
      b.addEventListener('mouseleave', () => name(finder.dataset.now));
    });
    finder.addEventListener('click', e => {
      const b = e.target.closest('button[data-s]');
      if (!b) return;
      pick(b.dataset.s);
      if (b.closest('.picker')) { const row = b.closest('.picker'); row.scrollTo({ left: b.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft - 20 }); }
    });
    // On the way to a service page, take the van along if it is on screen.
    finder.addEventListener('click', e => {
      if (!e.target.closest('.readout a[href*="services/"]') || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const box = stage().getBoundingClientRect();
      if (box.bottom < 80 || box.top > innerHeight) return;
      stage().classList.add('leaving');
      try { sessionStorage.setItem('bac-van', finder.dataset.now); } catch (err) {}
    });
    window.addEventListener('pageshow', () => stages.forEach(n => n.classList.remove('leaving')));
    // Arrive on the real van, then scan once when it comes into view.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stages.forEach(n => n.classList.remove('xray'));
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); pick(finder.dataset.now); } }, { threshold: .6 });
      io.observe(finder.querySelector('.viewer'));
    }
  }

  // Service pages: the real van arrives first, then one scan shows the part.
  // If the van came along from the home page it is already lit, so it stays as it is.
  let came = null;
  try { came = sessionStorage.getItem('bac-van'); sessionStorage.removeItem('bac-van'); } catch (err) {}
  if ($('.scan')) show($('.scan'), mine());
  const scan = $('.scan .stage.xray:not([hidden])');
  const along = !!scan && !!came && came === $('.scan').dataset.now;
  if (along) scan.classList.add('still');
  if (scan && !along && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const view = scan.dataset.view;
    scan.classList.remove('xray'); delete scan.dataset.view;
    setTimeout(() => { scan.classList.add('xray'); if (view) scan.dataset.view = view; }, 600);
  }

  document.querySelectorAll('.clip').forEach(c => {
    const v = c.querySelector('video'), b = c.querySelector('.play');
    v.controls = false; b.hidden = false;
    b.addEventListener('click', () => { b.hidden = true; v.controls = true; v.focus(); v.play().catch(() => {}); });
  });

  // The main clip on a service page plays silently while it is on screen, unless the visitor prefers less motion or paused it.
  const auto = $('video[data-auto]');
  if (auto && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ours = false, stopped = false;
    auto.addEventListener('pause', () => { if (!ours) stopped = true; ours = false; });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped) auto.play().catch(() => {});
      else if (!e.isIntersecting && !auto.paused) { ours = true; auto.pause(); }
    }, { threshold: .3 }).observe(auto);
  }
  all();
})();
