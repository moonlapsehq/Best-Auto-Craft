/* Mock data layer. Everything lives in localStorage; swap these functions for API calls later. */
(function () {
  const KEY = 'bac-demo-jobs-v1';
  const LANG = 'bac-demo-lang';

  // Services, symptoms and durations are SAMPLE content to be confirmed with the workshop.
  const PARTS = {
    engine:   { on: ['hiace'], en: ['Engine', 'Hard starting, smoke, overheating or loss of power on climbs.', '1 to 3 days'], ne: ['इन्जिन', 'स्टार्ट हुन गाह्रो, धुवाँ आउने, तात्ने वा उकालोमा तान्न नसक्ने।', '१ देखि ३ दिन'] },
    gearbox:  { on: ['hiace'], en: ['Gearbox and clutch', 'Gears that slip, grind or jump out, or a clutch that bites late.', '1 to 2 days'], ne: ['गियरबक्स र क्लच', 'गियर चिप्लिने, आवाज आउने वा क्लचले ढिलो समात्ने।', '१ देखि २ दिन'] },
    battery:  { on: ['ev'], en: ['Battery pack', 'Range dropping, uneven charge or a battery warning on the dash.', 'Half a day to check'], ne: ['ब्याट्री प्याक', 'रेन्ज घट्ने, चार्ज नमिल्ने वा ड्यासमा ब्याट्रीको चेतावनी आउने।', 'जाँच्न आधा दिन'] },
    motor:    { on: ['ev'], en: ['Motor and controller', 'Jerky pull-away, whining, or power cutting out under load.', '1 day'], ne: ['मोटर र कन्ट्रोलर', 'झट्का दिने, आवाज आउने वा लोडमा पावर काटिने।', '१ दिन'] },
    charging: { on: ['ev'], en: ['Charging', 'Slow charging, a loose port, or a charger that will not connect.', '2 to 4 hours'], ne: ['चार्जिङ', 'ढिलो चार्ज हुने, पोर्ट खुकुलो हुने वा चार्जर नजोडिने।', '२ देखि ४ घण्टा'] },
    brakes:   { on: ['hiace', 'ev'], en: ['Brakes', 'Squealing, a soft pedal, or pulling to one side on descents.', '2 to 4 hours'], ne: ['ब्रेक', 'चिच्याउने, पेडल नरम हुने वा ओरालोमा एकातिर तान्ने।', '२ देखि ४ घण्टा'] },
    suspension:{ on: ['hiace', 'ev'], en: ['Suspension and wheels', 'Knocking on rough road, leaning, or tyres wearing unevenly.', 'Half a day'], ne: ['सस्पेन्सन र पाङ्ग्रा', 'खाल्डोमा आवाज आउने, गाडी ढल्कने वा टायर असमान खिइने।', 'आधा दिन'] },
    ac:       { on: ['hiace', 'ev'], en: ['Air conditioning', 'Weak cooling in the back rows, bad smell or water dripping.', '2 to 4 hours'], ne: ['एसी', 'पछाडिका सिटमा चिसो नपुग्ने, गन्हाउने वा पानी चुहिने।', '२ देखि ४ घण्टा'] },
    body:     { on: ['hiace', 'ev'], en: ['Body and paint', 'Dents, rust, scratches, or a full repaint in your colours.', '2 to 7 days'], ne: ['बडी र रङ', 'कुच्चिएको, खिया, कोरिएको वा पूरै नयाँ रङ।', '२ देखि ७ दिन'] }
  };

  const T = {
    en: {
      place: 'Pokhara-9, Kaski', open: 'Open day and night',
      navServices: 'Services', navWorkshop: 'Workshop', navTrack: 'Track your van', navContact: 'Contact', navSite: 'Back to website', book: 'Book a visit', callNow: 'Call 985-6063877',
      h1: 'HiAce and EV van repair in Pokhara', lead: 'Engine, gearbox, suspension, body and electric systems. Call ahead or book a time, and we will have space for your van.',
      servicesH: 'What we work on', gearboxP: 'Slipping, grinding or jumping out of gear. We strip it, find the worn parts and rebuild it.', engineP: 'Hard starting, smoke, overheating, or no pull on the climbs.', wheelsH: 'Brakes, wheels and suspension', wheelsP: 'Noise on rough road, uneven tyres, or pulling to one side.', bodyP: 'Dents, rust, lights and glass, up to a full repaint.',
      evH: 'Electric vans', evP: 'Battery checks, motor and controller faults, and charging problems. Tell us the model when you book so we can prepare.', alsoH: 'Every van', alsoP: 'Air conditioning, regular servicing and full inspections before a long trip.',
      workshopH: 'A yard built for vans', workshopP: 'There is room under the roof for a whole row of HiAces, and a steel ramp for getting underneath them.', nightP: 'Vans run late, so we do too. If you break down at night, call.', teamP: 'Some of the crew in Pokhara-9.',
      bookH: 'Book a visit', bookP: 'If the van cannot be driven, call us instead.', how1: 'Choose a time', how1p: 'Tell us what is wrong and when you can come.', how2: 'Bring the van in', how2p: 'We are beside the Transport Office at Prithvi Chowk.', how3: 'Follow the work', how3p: 'Use your job number to see when the van is ready.', skip: 'Skip to services', menu: 'Menu', callShort: 'Call now', customers: 'Customers', follow: 'Follow us on Facebook', about: 'Repair and maintenance for Toyota HiAce and electric vans in Pokhara.',
      vehicle: 'Your van', hiace: 'Toyota HiAce', ev: 'EV van', work: 'What needs doing?', workHint: 'Leave this blank if you are not sure and we will inspect it.', inspect: 'Full inspection',
      plate: 'Number plate', day: 'Day', time: 'Arrival time', choose: 'Choose a time', full: 'full', name: 'Your name', phone: 'Mobile number', submit: 'Book visit',
      ePlate: 'Enter the number on your plate.', eTime: 'Choose an arrival time.', eName: 'Enter your name.', ePhone: 'Enter a 10-digit mobile number starting with 9.',
      booked: 'Your visit is booked', keep: 'Keep this job number. You can use it to see how the work is going.', trackThis: 'Track this van', another: 'Book another van',
      trackH: 'Track your van', trackP: 'Enter the job number from your booking. For this demo, try BAC-1042.', jobNo: 'Job number', find: 'Check progress', notFound: 'No job has that number. Check your booking and try again.',
      stages: ['Booked in', 'Inspecting', 'Repairing', 'Road test', 'Ready'],
      stageSay: ['We are expecting your van.', 'A mechanic is checking the van.', 'The repair is under way.', 'We are test driving it.', 'Your van is ready to collect.'],
      watch: 'Watch video', seeAll: 'More videos on our Facebook page', bookThis: 'Book this repair', bookEv: 'Book an EV van', bookInspect: 'Book an inspection',
      contactH: 'Contact', address: 'Address', phoneL: 'Phone', emailL: 'Email', hours: 'Hours', findH: 'Find us at Prithvi Chowk', addr: 'Next to the Transport Office, Prithvi Chowk, Pokhara-9', findP: 'The red pins are the two Transport Office buildings. Our workshop is right next to them. Call if you cannot find the gate.', directions: 'Get directions', staff: 'Workshop board (staff)',
      demo: 'Demo website. Services and jobs shown are samples, and bookings stay in this browser.',
      boardH: 'Workshop board', boardP: 'Move a van to its next stage. The customer sees it on the tracking page.',
      next: 'Move to', back: 'Move back', done: 'Mark collected', empty: 'No vans', reset: 'Reset sample jobs', vans: 'vans in the workshop', arriving: 'Arriving'
    },
    ne: {
      place: 'पोखरा-९, कास्की', open: 'दिनरात खुला',
      navServices: 'सेवाहरू', navWorkshop: 'वर्कशप', navTrack: 'गाडीको अवस्था', navContact: 'सम्पर्क', navSite: 'वेबसाइटमा फर्कनुहोस्', book: 'समय बुक गर्नुहोस्', callNow: 'फोन 985-6063877',
      h1: 'पोखरामा हाइएस र ईभी भ्यान मर्मत', lead: 'इन्जिन, गियरबक्स, सस्पेन्सन, बडी र विद्युतीय प्रणाली। फोन गर्नुहोस् वा समय बुक गर्नुहोस्, हामी तपाईंको गाडीका लागि ठाउँ राख्छौँ।',
      servicesH: 'हामी के मर्मत गर्छौँ', gearboxP: 'गियर चिप्लिने, आवाज आउने वा उम्किने। खोलेर खिइएका पार्ट बदलेर फेरि जोड्छौँ।', engineP: 'स्टार्ट हुन गाह्रो, धुवाँ, तात्ने वा उकालोमा नतान्ने।', wheelsH: 'ब्रेक, पाङ्ग्रा र सस्पेन्सन', wheelsP: 'खाल्डोमा आवाज, टायर असमान खिइने वा एकातिर तान्ने।', bodyP: 'कुच्चिएको, खिया, बत्ती र सिसादेखि पूरै नयाँ रङसम्म।',
      evH: 'विद्युतीय भ्यान', evP: 'ब्याट्री जाँच, मोटर र कन्ट्रोलरको समस्या, चार्जिङको समस्या। बुक गर्दा मोडेल बताउनुहोस्, हामी तयारी गर्छौँ।', alsoH: 'सबै भ्यान', alsoP: 'एसी, नियमित सर्भिसिङ र लामो यात्राअघिको पूरै जाँच।',
      workshopH: 'भ्यानकै लागि बनेको यार्ड', workshopP: 'छानामुनि लहरै हाइएस राख्ने ठाउँ र मुनिबाट काम गर्न फलामे र्‍याम्प छ।', nightP: 'गाडी राति पनि चल्छन्, त्यसैले हामी पनि खुला छौँ। राति बिग्रियो भने फोन गर्नुहोस्।', teamP: 'पोखरा-९ को हाम्रो टोलीका केही साथी।',
      bookH: 'समय बुक गर्नुहोस्', bookP: 'गाडी चल्दैन भने सिधै फोन गर्नुहोस्।', how1: 'समय छान्नुहोस्', how1p: 'के बिग्रियो र कहिले आउनुहुन्छ बताउनुहोस्।', how2: 'गाडी ल्याउनुहोस्', how2p: 'हामी पृथ्वीचोकको यातायात कार्यालयसँगै छौँ।', how3: 'काम हेर्दै गर्नुहोस्', how3p: 'काम नम्बरबाट गाडी कहिले तयार हुन्छ हेर्नुहोस्।', skip: 'सेवाहरूमा जानुहोस्', menu: 'मेनु', callShort: 'फोन गर्नुहोस्', customers: 'ग्राहकका लागि', follow: 'फेसबुकमा हामीलाई पछ्याउनुहोस्', about: 'पोखरामा टोयोटा हाइएस र विद्युतीय भ्यानको मर्मत तथा सर्भिसिङ।',
      vehicle: 'तपाईंको गाडी', hiace: 'टोयोटा हाइएस', ev: 'ईभी भ्यान', work: 'के काम गर्नुपर्छ?', workHint: 'थाहा छैन भने खाली छोड्नुहोस्, हामी जाँच्छौँ।', inspect: 'पूरै जाँच',
      plate: 'नम्बर प्लेट', day: 'दिन', time: 'आउने समय', choose: 'समय छान्नुहोस्', full: 'भरियो', name: 'तपाईंको नाम', phone: 'मोबाइल नम्बर', submit: 'बुक गर्नुहोस्',
      ePlate: 'गाडीको नम्बर लेख्नुहोस्।', eTime: 'आउने समय छान्नुहोस्।', eName: 'आफ्नो नाम लेख्नुहोस्।', ePhone: '९ बाट सुरु हुने १० अङ्कको मोबाइल नम्बर लेख्नुहोस्।',
      booked: 'तपाईंको समय बुक भयो', keep: 'यो काम नम्बर राख्नुहोस्। यसैबाट काम कहाँ पुग्यो हेर्न सकिन्छ।', trackThis: 'यो गाडी हेर्नुहोस्', another: 'अर्को गाडी बुक गर्नुहोस्',
      trackH: 'गाडीको अवस्था', trackP: 'बुकिङमा पाएको काम नम्बर लेख्नुहोस्। डेमोका लागि BAC-1042 हाल्नुहोस्।', jobNo: 'काम नम्बर', find: 'अवस्था हेर्नुहोस्', notFound: 'यो नम्बरको काम भेटिएन। बुकिङ हेरेर फेरि प्रयास गर्नुहोस्।',
      stages: ['दर्ता', 'जाँच', 'मर्मत', 'रोड टेस्ट', 'तयार'],
      stageSay: ['हामी तपाईंको गाडी कुरिरहेका छौँ।', 'मेकानिकले गाडी जाँच्दै हुनुहुन्छ।', 'मर्मतको काम भइरहेको छ।', 'चलाएर जाँचिँदै छ।', 'गाडी लैजान तयार छ।'],
      watch: 'भिडियो हेर्नुहोस्', seeAll: 'फेसबुक पेजमा थप भिडियो', bookThis: 'यो मर्मत बुक गर्नुहोस्', bookEv: 'ईभी भ्यान बुक गर्नुहोस्', bookInspect: 'जाँच बुक गर्नुहोस्',
      contactH: 'सम्पर्क', address: 'ठेगाना', phoneL: 'फोन', emailL: 'इमेल', hours: 'समय', findH: 'पृथ्वीचोकमा भेट्नुहोस्', addr: 'यातायात कार्यालयसँगै, पृथ्वीचोक, पोखरा-९', findP: 'नक्साका राता चिन्ह यातायात कार्यालयका दुई भवन हुन्। हाम्रो वर्कशप त्यहीँसँगै छ। नभेटिए फोन गर्नुहोस्।', directions: 'बाटो हेर्नुहोस्', staff: 'वर्कशप बोर्ड (कर्मचारी)',
      demo: 'डेमो वेबसाइट। देखाइएका सेवा र कामहरू नमुना हुन्, र बुकिङ यही ब्राउजरमा मात्र रहन्छ।',
      boardH: 'वर्कशप बोर्ड', boardP: 'गाडीलाई अर्को चरणमा सार्नुहोस्। ग्राहकले आफ्नो पेजमा देख्नुहुन्छ।',
      next: 'सार्नुहोस्:', back: 'पछाडि', done: 'गाडी लगियो', empty: 'गाडी छैन', reset: 'नमुना फेरि राख्नुहोस्', vans: 'गाडी वर्कशपमा', arriving: 'आउने'
    }
  };

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayFrom = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

  const seed = () => [
    { id: 'BAC-1042', plate: 'GA 1 KHA 0042', type: 'hiace', parts: ['gearbox', 'brakes'], date: iso(dayFrom(-1)), slot: '10:00', name: 'Sample driver A', stage: 2 },
    { id: 'BAC-1043', plate: 'GA 1 KHA 0107', type: 'ev', parts: ['battery'], date: iso(dayFrom(0)), slot: '07:00', name: 'Sample driver B', stage: 1 },
    { id: 'BAC-1044', plate: 'GA 1 KHA 0311', type: 'hiace', parts: ['suspension'], date: iso(dayFrom(-1)), slot: '13:00', name: 'Sample driver C', stage: 3 },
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
      document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    }
  };
})();
