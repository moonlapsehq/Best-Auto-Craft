(function () {
  const $ = s => document.querySelector(s);
  const { PARTS, T, esc } = BAC;
  let lang = BAC.lang, picked = new Set(), errors = {}, tracked = 'BAC-1042', lastJob = null;
  let day = BAC.iso(BAC.dayFrom(1)), slot = '';
  const t = k => T[lang][k];
  const type = () => $('[name=type]:checked').value;
  const taken = s => BAC.jobs().filter(j => j.date === day && j.slot === s).length >= BAC.CAPACITY;

  function drawForm() {
    if (slot && taken(slot)) slot = '';
    $('#parts').innerHTML = Object.keys(PARTS).filter(k => PARTS[k].on.includes(type())).map(k => `<label><input type="checkbox" value="${k}" ${picked.has(k) ? 'checked' : ''}><span>${esc(PARTS[k][lang][0])}</span></label>`).join('');
    $('#day').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => { const d = BAC.iso(BAC.dayFrom(n)); return `<option value="${d}">${esc(BAC.date(d, lang))}</option>`; }).join('');
    $('#day').value = day;
    $('#slot').innerHTML = `<option value="">${esc(t('choose'))}</option>` + BAC.SLOTS.map(s => `<option value="${s}" ${taken(s) ? 'disabled' : ''}>${esc(BAC.time(s, lang))}${taken(s) ? ` (${esc(t('full'))})` : ''}</option>`).join('');
    $('#slot').value = slot;
    [['plate', 'ePlate'], ['slot', 'eTime'], ['name', 'eName'], ['phone', 'ePhone']].forEach(([f, k]) => {
      $('#e-' + f).textContent = errors[f] ? t(k) : '';
      $('#' + f).setAttribute('aria-invalid', !!errors[f]);
    });
    $('#form').hidden = !!lastJob; $('#done').hidden = !lastJob;
    if (lastJob) $('#done').innerHTML = `<h3>${esc(t('booked'))}</h3><p class="jobid">${esc(lastJob.id)}</p><p>${esc(lastJob.plate)}<br>${esc(BAC.date(lastJob.date, lang))}, ${esc(BAC.time(lastJob.slot, lang))}</p><p>${esc(t('keep'))}</p><div class="actions"><a class="btn" href="#track" id="trackthis">${esc(t('trackThis'))}</a><button class="btn ghost" id="again">${esc(t('another'))}</button></div>`;
  }

  function drawTrack() {
    const j = BAC.find(tracked);
    $('#result').innerHTML = !j ? `<p class="missing">${esc(t('notFound'))}</p>`
      : `<p class="jobline"><b>${esc(j.plate)}</b> ${(j.parts.length ? j.parts.map(p => PARTS[p][lang][0]) : [t('inspect')]).map(esc).join(', ')}</p>
         <ol class="steps">${t('stages').map((s, i) => `<li class="${i < j.stage ? 'past' : i === j.stage ? 'now' : ''}" ${i === j.stage ? 'aria-current="step"' : ''}>${esc(s)}</li>`).join('')}</ol>
         <p class="say">${esc(t('stageSay')[j.stage])}</p>`;
  }

  function all() {
    BAC.paintText(lang);
    $('#year').textContent = BAC.num(new Date().getFullYear(), lang);
    document.querySelectorAll('[data-part]').forEach(h => { h.textContent = PARTS[h.dataset.part][lang][0]; });
    drawForm(); drawTrack();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang],[data-book],#trackthis,#again');
    if (!b) return;
    if (b.dataset.lang) { lang = BAC.lang = b.dataset.lang; all(); }
    else if ('book' in b.dataset) { // arrive at the form with the right van and work already chosen
      const want = b.dataset.book; lastJob = null;
      $(`[name=type][value=${want === 'ev' ? 'ev' : 'hiace'}]`).checked = true;
      picked = new Set(want === 'ev' ? [] : want.split(',').filter(Boolean)); drawForm();
    }
    else if (b.id === 'trackthis') { tracked = $('#jobno').value = lastJob.id; drawTrack(); }
    else { lastJob = null; picked.clear(); slot = ''; $('#form').reset(); drawForm(); $('#plate').focus(); }
  });
  $('#form').addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'type') { picked = new Set([...picked].filter(k => PARTS[k].on.includes(type()))); drawForm(); }
    else if (el.type === 'checkbox') el.checked ? picked.add(el.value) : picked.delete(el.value);
    else if (el.id === 'day') { day = el.value; drawForm(); }
    else if (el.id === 'slot') { slot = el.value; if (slot) errors.slot = false; drawForm(); }
  });
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const plate = $('#plate').value.trim().toUpperCase(), name = $('#name').value.trim();
    const phone = $('#phone').value.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/\D/g, '').replace(/^977(?=\d{10}$)/, '');
    errors = { slot: !slot || taken(slot), plate: !/[0-9०-९]/.test(plate), phone: !/^9\d{9}$/.test(phone), name: !name };
    const bad = Object.keys(errors).find(k => errors[k]);
    if (bad) { drawForm(); $('#' + bad).focus(); return; }
    lastJob = BAC.add({ plate, name, type: type(), parts: [...picked], date: day, slot }); // the demo does not keep phone numbers
    drawForm(); $('#done').focus();
  });
  $('#trackform').addEventListener('submit', e => { e.preventDefault(); const v = $('#jobno').value.trim().toUpperCase(); tracked = /^\d+$/.test(v) ? 'BAC-' + v : v; drawTrack(); });
  window.addEventListener('storage', e => { if (e.key === BAC.KEY) { drawForm(); drawTrack(); } });
  // Phone and tablet menu.
  const menuBtn = $('.menubtn'), head = $('.head');
  const setMenu = open => { head.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!head.classList.contains('open')));
  document.addEventListener('click', e => { if (!e.target.closest('.menubtn') && (!e.target.closest('#menu') || e.target.closest('#menu a'))) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  // The bottom bar steps aside while someone is filling in the booking form.
  new IntersectionObserver(([e]) => document.body.classList.toggle('inform', e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' }).observe($('#book'));

  // Mark the section being read in the header menu.
  const links = [...document.querySelectorAll('.head nav a')];
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const a = links.find(l => l.hash === '#' + e.target.id);
    if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => seen.observe($(l.hash)));
  all();
})();
