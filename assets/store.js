/* Mock data layer. Everything lives in localStorage; swap these functions for API calls later. */
(function () {
  const KEY = 'bac-demo-jobs-v1';
  const LANG = 'bac-demo-lang';

  // What can be ticked on the booking form. Built from the services in content.js; electric vehicles get their own three.
  const C = window.BAC_CONTENT, PARTS = {};
  const EV = { battery: ['Battery pack', 'ब्याट्री प्याक'], motor: ['Motor and controller', 'मोटर र कन्ट्रोलर'], charging: ['Charging', 'चार्जिङ'] };
  C.SERVICES.forEach(s => {
    if (s.parts) s.parts.forEach(k => { PARTS[k] = { on: s.on, en: [EV[k][0]], ne: [EV[k][1]] }; });
    else PARTS[s.id] = { on: s.on, en: [s.name[0]], ne: [s.name[1]] };
  });

  const T = {
    en: {
      place: 'Pokhara-9, Kaski', open: 'Open 24 hours',
      navServices: 'Services', navWorkshop: 'Workshop', navTrack: 'Track your vehicle', navContact: 'Contact', navSite: 'Back to website', book: 'Book a visit', callNow: 'Call 985-6063877',
      h1: 'Toyota HiAce, car and EV repair in Pokhara', lead: 'We repair engines, gearboxes, brakes, suspension, body, paint and electrical systems. Call us or book a time before you come.',
      servicesH: 'Our repair services', 
      workshopH: 'A workshop for vans and cars', workshopP: 'We have covered space for many Toyota HiAce vans and cars, and a steel ramp that lets our mechanics work underneath them.', nightP: 'We are open 24 hours. If your vehicle breaks down at night, call us.', crewP: 'These are the people who repair your vehicle.', 
      bookH: 'Book a visit', bookP: 'If your vehicle cannot be driven, please call us instead of booking.', how1: 'Choose a time', how1p: 'Tell us what is wrong and when you can come.', how2: 'Bring your vehicle', how2p: 'Our workshop is next to the Transport Office at Prithvi Chowk.', how3: 'Check the progress', how3p: 'Use your booking number to see if your vehicle is ready.', skip: 'Skip to main content', menu: 'Menu', callShort: 'Call now', customers: 'For customers', follow: 'Follow us on Facebook', about: 'We repair and service Toyota HiAce vans, cars and electric vehicles in Pokhara.',
      vehicle: 'Which vehicle do you have?', hiace: 'Toyota HiAce', car: 'Car', ev: 'Electric car or van (EV)', work: 'What is the problem?', workHint: 'Choose one or more. If you are not sure, leave this empty and we will check the whole vehicle.', inspect: 'Full check-up',
      plate: 'Number plate', day: 'Which day will you come?', time: 'What time will you come?', choose: 'Choose a time', full: 'full', name: 'Your name', phone: 'Mobile number', submit: 'Confirm booking',
      ePlate: 'Please enter your number plate.', eTime: 'Please choose a time.', eName: 'Please enter your name.', ePhone: 'Please enter a 10-digit mobile number that starts with 9.',
      booked: 'Your booking is confirmed', keep: 'Please save this booking number. You can use it to check the progress of your vehicle.', trackThis: 'Check progress', another: 'Book another vehicle',
      trackH: 'Track your vehicle', trackP: 'Enter your booking number to see how the repair is going. To try this demo, use BAC-1042.', jobNo: 'Booking number', find: 'Check progress', notFound: 'We could not find this booking number. Please check it and try again.',
      stages: ['Booked', 'Checking', 'Repairing', 'Test drive', 'Ready'],
      stageSay: ['Your booking is confirmed. Please bring your vehicle.', 'A mechanic is checking your vehicle.', 'We are repairing your vehicle.', 'We are test driving your vehicle.', 'Your vehicle is ready. You can collect it now.'],
      seeAll: 'Watch more videos on Facebook', bookInspect: 'Book a check-up',
      contactH: 'Contact', address: 'Address', findH: 'Find us at Prithvi Chowk', addr: 'Next to the Transport Office, Prithvi Chowk, Pokhara-9', findP: 'The red pin on the map shows our workshop. If you cannot find it, please call us.', directions: 'Get directions', staff: 'Workshop board (staff)',
      demo: 'This is a demo website. The services and jobs shown are examples, and bookings are saved only in this browser.',
      boardH: 'Workshop board', boardP: 'Move each vehicle to its next step. The customer will see the change on the tracking page.',
      next: 'Move to:', back: 'Move back', done: 'Vehicle collected', empty: 'No vehicles here', reset: 'Reset example jobs', vans: 'vehicles in the workshop', arriving: 'Arriving'
    },
    ne: {
      place: 'पोखरा-९, कास्की', open: 'दिनरात खुला',
      navServices: 'सेवाहरू', navWorkshop: 'वर्कशप', navTrack: 'गाडीको अवस्था', navContact: 'सम्पर्क', navSite: 'वेबसाइटमा फर्कनुहोस्', book: 'समय बुक गर्नुहोस्', callNow: 'फोन 985-6063877',
      h1: 'पोखरामा टोयोटा हाइएस, कार र ईभी मर्मत', lead: 'इन्जिन, गियरबक्स, सस्पेन्सन, बडी र विद्युतीय प्रणाली। फोन गर्नुहोस् वा समय बुक गर्नुहोस्, हामी तपाईंको गाडीका लागि ठाउँ राख्छौँ।',
      servicesH: 'हामी के मर्मत गर्छौँ', 
      workshopH: 'भ्यान र कार मर्मत गर्ने वर्कशप', workshopP: 'छानामुनि टोयोटा हाइएस र कार राख्ने ठाउँ र मुनिबाट काम गर्न फलामे र्‍याम्प छ।', nightP: 'गाडी राति पनि चल्छन्, त्यसैले हामी पनि खुला छौँ। राति बिग्रियो भने फोन गर्नुहोस्।', crewP: 'तपाईंको गाडी मर्मत गर्ने हाम्रो टोली।', 
      bookH: 'समय बुक गर्नुहोस्', bookP: 'गाडी चल्दैन भने सिधै फोन गर्नुहोस्।', how1: 'समय छान्नुहोस्', how1p: 'के बिग्रियो र कहिले आउनुहुन्छ बताउनुहोस्।', how2: 'गाडी ल्याउनुहोस्', how2p: 'हामी पृथ्वीचोकको यातायात कार्यालयसँगै छौँ।', how3: 'काम हेर्दै गर्नुहोस्', how3p: 'काम नम्बरबाट गाडी कहिले तयार हुन्छ हेर्नुहोस्।', skip: 'सेवाहरूमा जानुहोस्', menu: 'मेनु', callShort: 'फोन गर्नुहोस्', customers: 'ग्राहकका लागि', follow: 'फेसबुकमा हामीलाई पछ्याउनुहोस्', about: 'पोखरामा टोयोटा हाइएस, कार र विद्युतीय गाडीको मर्मत तथा सर्भिसिङ।',
      vehicle: 'तपाईंको गाडी', hiace: 'टोयोटा हाइएस', car: 'कार', ev: 'विद्युतीय कार वा भ्यान (ईभी)', work: 'के काम गर्नुपर्छ?', workHint: 'थाहा छैन भने खाली छोड्नुहोस्, हामी जाँच्छौँ।', inspect: 'पूरै जाँच',
      plate: 'नम्बर प्लेट', day: 'दिन', time: 'आउने समय', choose: 'समय छान्नुहोस्', full: 'भरियो', name: 'तपाईंको नाम', phone: 'मोबाइल नम्बर', submit: 'बुक गर्नुहोस्',
      ePlate: 'गाडीको नम्बर लेख्नुहोस्।', eTime: 'आउने समय छान्नुहोस्।', eName: 'आफ्नो नाम लेख्नुहोस्।', ePhone: '९ बाट सुरु हुने १० अङ्कको मोबाइल नम्बर लेख्नुहोस्।',
      booked: 'तपाईंको समय बुक भयो', keep: 'यो काम नम्बर राख्नुहोस्। यसैबाट काम कहाँ पुग्यो हेर्न सकिन्छ।', trackThis: 'यो गाडी हेर्नुहोस्', another: 'अर्को गाडी बुक गर्नुहोस्',
      trackH: 'गाडीको अवस्था', trackP: 'बुकिङमा पाएको काम नम्बर लेख्नुहोस्। डेमोका लागि BAC-1042 हाल्नुहोस्।', jobNo: 'काम नम्बर', find: 'अवस्था हेर्नुहोस्', notFound: 'यो नम्बरको काम भेटिएन। बुकिङ हेरेर फेरि प्रयास गर्नुहोस्।',
      stages: ['दर्ता', 'जाँच', 'मर्मत', 'रोड टेस्ट', 'तयार'],
      stageSay: ['हामी तपाईंको गाडी कुरिरहेका छौँ।', 'मेकानिकले गाडी जाँच्दै हुनुहुन्छ।', 'मर्मतको काम भइरहेको छ।', 'चलाएर जाँचिँदै छ।', 'गाडी लैजान तयार छ।'],
      seeAll: 'फेसबुक पेजमा थप भिडियो', bookInspect: 'जाँच बुक गर्नुहोस्',
      contactH: 'सम्पर्क', address: 'ठेगाना', findH: 'पृथ्वीचोकमा भेट्नुहोस्', addr: 'यातायात कार्यालयसँगै, पृथ्वीचोक, पोखरा-९', findP: 'रातो पिन हाम्रो वर्कशप हो, यातायात कार्यालयको ठीक छेउमा। गेट भेटिएन भने फोन गर्नुहोस्।', directions: 'बाटो हेर्नुहोस्', staff: 'वर्कशप बोर्ड (कर्मचारी)',
      demo: 'डेमो वेबसाइट। देखाइएका सेवा र कामहरू नमुना हुन्, र बुकिङ यही ब्राउजरमा मात्र रहन्छ।',
      boardH: 'वर्कशप बोर्ड', boardP: 'गाडीलाई अर्को चरणमा सार्नुहोस्। ग्राहकले आफ्नो पेजमा देख्नुहुन्छ।',
      next: 'सार्नुहोस्:', back: 'पछाडि', done: 'गाडी लगियो', empty: 'गाडी छैन', reset: 'नमुना फेरि राख्नुहोस्', vans: 'गाडी वर्कशपमा', arriving: 'आउने'
    }
  };

  Object.assign(T.en, C.TEXT.en); Object.assign(T.ne, C.TEXT.ne);

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayFrom = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

  const seed = () => [
    { id: 'BAC-1042', plate: 'GA 1 KHA 0042', type: 'hiace', parts: ['gearbox', 'brakes'], date: iso(dayFrom(-1)), slot: '10:00', name: 'Sample driver A', stage: 2 },
    { id: 'BAC-1043', plate: 'GA 1 KHA 0107', type: 'ev', parts: ['battery'], date: iso(dayFrom(0)), slot: '07:00', name: 'Sample driver B', stage: 1 },
    { id: 'BAC-1044', plate: 'GA 1 KHA 0311', type: 'car', parts: ['suspension'], date: iso(dayFrom(-1)), slot: '13:00', name: 'Sample driver C', stage: 3 },
    { id: 'BAC-1045', plate: 'GA 1 KHA 0555', type: 'hiace', parts: ['engine', 'ac'], date: iso(dayFrom(1)), slot: '10:00', name: 'Sample driver D', stage: 0 },
    { id: 'BAC-1046', plate: 'GA 1 KHA 0620', type: 'ev', parts: ['charging'], date: iso(dayFrom(1)), slot: '10:00', name: 'Sample driver E', stage: 0 },
    { id: 'BAC-1041', plate: 'GA 1 KHA 0018', type: 'hiace', parts: ['body'], date: iso(dayFrom(-4)), slot: '07:00', name: 'Sample driver F', stage: 4 }
  ];

  let memory = null; // used if storage is unavailable
  const save = jobs => { memory = jobs; try { localStorage.setItem(KEY, JSON.stringify(jobs)); } catch (e) {} };
  const jobs = () => {
    try { const j = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(j)) return j; } catch (e) {}
    if (!memory) save(seed());
    return memory;
  };

  window.BAC = {
    PARTS, T, KEY, jobs, iso, dayFrom,
    SLOTS: ['07:00', '10:00', '13:00', '16:00'],
    CAPACITY: 2,
    reset: () => save(seed()),
    find: id => jobs().find(j => j.id === id),
    add(job) {
      const all = jobs();
      const n = Math.max(1046, ...all.map(j => +j.id.slice(4) || 0)) + 1;
      const made = { ...job, id: 'BAC-' + n, stage: 0 };
      save([...all, made]);
      return made;
    },
    move(id, by) { save(jobs().map(j => j.id === id ? { ...j, stage: Math.min(4, Math.max(0, j.stage + by)) } : j)); },
    collect(id) { save(jobs().filter(j => j.id !== id)); },
    get lang() { try { return localStorage.getItem(LANG) === 'ne' ? 'ne' : 'en'; } catch (e) { return 'en'; } },
    set lang(v) { try { localStorage.setItem(LANG, v); } catch (e) {} },
    esc: s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
    // Browsers often lack Nepali locale data, so Nepali digits, days and times are written out here.
    num: (n, lang) => lang === 'ne' ? String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(n),
    date(s, lang) {
      const d = new Date(s + 'T12:00');
      if (lang !== 'ne') return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
      return ['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'][d.getDay()] + ', ' + this.num(d.getDate(), lang) + ' ' + ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'][d.getMonth()];
    },
    time(s, lang) {
      const h = +s.slice(0, 2), h12 = h % 12 || 12;
      return lang === 'ne' ? (h < 12 ? 'बिहान ' : h < 16 ? 'दिउँसो ' : 'साँझ ') + this.num(h12, lang) + ' बजे' : h12 + ':00 ' + (h < 12 ? 'AM' : 'PM');
    },
    paintText(lang) {
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T[lang][el.dataset.t]; });
      const title = T[lang][document.body.dataset.title];
      if (title) document.title = title + ' | Best Auto Craft';
      document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    }
  };
})();
