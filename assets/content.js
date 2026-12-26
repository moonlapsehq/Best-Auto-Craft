/* Every service page is built from this file: edit here, then run `node build.mjs`.
   Symptoms, steps and times are SAMPLE content to be confirmed with the workshop.
   Text pairs are [English, Nepali]. Photos and clips are real, from the workshop's own Facebook reels. */
(function (root) {
  const PHOTO = {
    'clutch-housing': ['The bell housing with the clutch removed', ['Inside the clutch housing', 'क्लच बस्ने हाउजिङको भित्री भाग'], 40],
    'gearbox-out': ['A complete gearbox on the workshop floor', ['A gearbox removed from a van', 'गाडीबाट निकालिएको गियरबक्स'], 45],
    gearbox: ['Gearbox taken apart on the workshop floor', ['Gearbox parts ready to be checked', 'जाँच्न तयार गियर र साफ्ट'], 45],
    'wheels-off': ['White Toyota HiAce in the workshop with its front wheels removed', ['A van with its front wheels removed', 'अगाडिका पाङ्ग्रा खोलेर राखिएको गाडी'], 22],
    'wheel-off': ['A Toyota HiAce shell with a front wheel removed and the hub showing', ['A wheel removed so we can check the hub', 'पाङ्ग्रा खोलेपछि देखिने हब'], 45],
    tread: ['A pickup front tyre with deep tread, a man working behind it', ['Checking the parts around the tyre', 'टायरसँगै जोडिएका पार्ट जाँच्दै'], 40],
    ramp: ['A Toyota HiAce up on the blue steel ramp', ['A van on our steel ramp', 'फलामे र्‍याम्पमाथि टोयोटा हाइएस'], 35],
    'on-ramp': ['A silver Toyota HiAce on the blue steel ramp at night', ['A van on our ramp at night', 'राति र्‍याम्पमा काम हुँदै'], 35],
    'engine-parts': ['Mechanics working on an engine block with the pistons and camshafts laid out', ['Engine parts laid out during a rebuild', 'ओभरहलका लागि खोलिएका इन्जिनका पार्ट'], 50],
    'engine-bay': ['Toyota HiAce with its bonnet open while a mechanic works from the door', ['Checking an engine with the bonnet open', 'बोनेट खोलेर इन्जिन जाँच्दै'], 45],
    'bay-stripped': ['The front of a van with the grille removed and the bay open', ['The front grille removed for repair', 'अगाडिको भाग पुग्न ग्रिल खोलिएको'], 45],
    'heater-box': ['The heater and air conditioning box lifted out of a dashboard', ['The heater and AC unit removed from the dashboard', 'ड्यासबोर्डबाट निकालिएको हिटर र एसी बक्स'], 60],
    'dash-out': ['A mechanic under a removed dashboard with the wiring exposed', ['Checking the wiring behind the dashboard', 'ड्यासबोर्ड खोलेर वायरिङ हेर्दै'], 45],
    'door-panel': ['A mechanic smoothing a long body panel by hand', ['Smoothing a body panel by hand', 'हातैले प्यानल घोट्दै'], 45],
    polishing: ['Mechanic in a Best Auto Craft hoodie sanding a front wing', ['Smoothing a repaired front panel', 'अगाडिको विङमा पुटिन मिलाउँदै'], 72],
    'paint-masked': ['A small electric car masked before painting', ['Covered and ready for painting', 'छोपेर तयार पारिएको'], 28],
    'paint-primer': ['The same car in white primer', ['After the first coat (primer)', 'प्राइमर लगाएपछि'], 28],
    'paint-done': ['The same car finished in dark green', ['The finished car in green', 'हरियो रङमा तयार'], 40],
    'van-painted': ['A Toyota HiAce front end in fresh white paint, painter beside it', ['A Toyota HiAce with new white paint', 'टोयोटा हाइएसमा नयाँ सेतो रङ'], 42],
    wash: ['A white van being washed by hand in the yard, suds on the ground', ['Washing a van by hand', 'यार्डमा हातैले धुँदै'], 28]
  };

  // Clips: [alt text, caption, 'short' if the clip is 4:5 instead of 9:16]
  const CLIP = {
    clutch: ['Clutch housing and input shaft being worked on', ['Working on the clutch housing', 'हाउजिङ र इनपुट साफ्टमा काम हुँदै']],
    gearbox: ['A gearbox being opened and its gears lifted out', ['Opening a gearbox to check the gears', 'गियरबक्स खोलेर गियर निकाल्दै']],
    brakes: ['A brake booster taken apart, with its rubber seal held up', ['Changing the seal in a brake booster', 'सिल फेर्न खोलिएको ब्रेक बुस्टर']],
    tyres: ['A Toyota HiAce with one front wheel off', ['A Toyota HiAce with one wheel removed', 'टोयोटा हाइएसको पाङ्ग्रा खोलिएको']],
    wiring: ['A mechanic working under a removed dashboard', ['Finding a wiring fault behind the dashboard', 'ड्यासबोर्डपछाडिको वायर खोज्दै']],
    ev: ['An electric car with its front panels off and the drive unit showing', ['An electric car opened for repair', 'अगाडिको भाग खोलिएको विद्युतीय गाडी']],
    sanding: ['Sanding filler on the front wing of a van', ['Smoothing a repaired panel', 'मर्मत गरिएको विङ घोट्दै']],
    'crash-van': ['A man standing beside a white van with its front corner badly crushed', ['A badly damaged van in our workshop', 'हाम्रो वर्कशपमा धेरै बिग्रिएको गाडी'], 'short'],
    'van-respray': ['A painter spraying a covered van silver, then the finished van', ['Painting a van silver', 'गाडीमा सिल्भर रङ लगाउँदै'], 'short'],
    engine: ['Mechanics taking a 2KD diesel engine apart and putting it back together', ['Rebuilding a 2KD diesel engine', '2KD डिजेल इन्जिन ओभरहल गर्दै']],
    windscreen: ['Two men lifting a windscreen from a Toyota HiAce', ['Removing a Toyota HiAce windscreen', 'टोयोटा हाइएसको अगाडिको सिसा निकाल्दै']],
    washing: ['Vans being washed at night under the workshop lights', ['Washing vans at night', 'वर्कशपको बत्तीमा राति धुँदै']],
    'wash-bay': ['Two vans in the wash bay at night, spray in the air and a worker beside them', ['Washing vans in our wash bay', 'वासिङ बेमा गाडी धुँदै']],
    underneath: ['Two mechanics working under a van on the ramp', ['Two mechanics working under a van', 'एउटै गाडीमुनि दुई मेकानिक']],
    yard: ['Vans parked in the yard and under the workshop roof', ['A look around our workshop', 'यार्डको एक झलक']],
  };

  const GROUPS = {
    under: ['Underneath', 'गाडीमुनि'],
    drive: ['Engine and electrical', 'इन्जिन र बिजुली'],
    outside: ['Outside', 'बाहिरी भाग']
  };

  const S = [
    { id: 'clutch', group: 'under', on: ['hiace', 'car'], name: ['Clutch', 'क्लच'], time: ['1 to 2 days', '१ देखि २ दिन'],
      lead: ['If the engine gets louder but the vehicle does not speed up, the clutch is probably worn. We remove the gearbox, check all the clutch parts and replace the worn ones.', 'इन्जिन कराउँछ तर गाडी तान्दैन भने प्रायः क्लच खिइएको हुन्छ। गियरबक्स झारेर क्लच वरिपरिका सबै पार्ट जाँच्छौँ र चाहिएको फेर्छौँ।'],
      signs: [['The engine gets louder but the vehicle does not go faster', 'इन्जिन कराउने तर गाडी नबढ्ने'], ['You smell burning when driving uphill', 'उकालोमा डढेको गन्ध आउने'], ['The clutch pedal is hard to press, or works only near the top', 'पेडल गह्रौँ हुने वा धेरै माथि मात्र समात्ने'], ['The vehicle shakes when you start moving', 'गाडी हिँडाउँदा थर्कने']],
      work: [['Replace the clutch plate and pressure plate', 'क्लच प्लेट र प्रेसर प्लेट'], ['Replace the release bearing', 'रिलिज बेयरिङ'], ['Check the flywheel surface', 'फ्लाइह्विलको सतह जाँच'], ['Check the clutch fluid and cylinders', 'क्लच फ्लुइड, मास्टर र स्लेभ सिलिन्डर']],
      clip: 'clutch', shots: ['clutch-housing', 'gearbox-out'], also: ['gearbox', 'engine'] },
    { id: 'gearbox', group: 'under', on: ['hiace', 'car'], name: ['Gearbox', 'गियरबक्स'], time: ['1 to 3 days', '१ देखि ३ दिन'],
      lead: ['If the gears slip, grind or will not stay in place, the gearbox needs attention. We open it, find the worn parts and rebuild it.', 'गियर चिप्लिने, आवाज आउने वा उम्किने। गियरबक्स खोलेर खिइएका पार्ट फेला पार्छौँ र फेरि जोड्छौँ।'],
      signs: [['You hear grinding when you change gear', 'गियर फेर्दा घ्यार्र आवाज आउने'], ['The gear slips out when driving downhill', 'ओरालोमा गियर उम्किने'], ['You hear a whining sound that changes with speed', 'गतिसँगै बदलिने आवाज आउने'], ['There is oil on the ground under the middle of the vehicle', 'गाडीको बीचमुनि तेल चुहिने']],
      work: [['Replace worn bearings, gears and synchro rings', 'बेयरिङ, गियर र सिन्क्रो रिङ'], ['Replace oil seals and gaskets', 'तेल सिल र ग्यास्केट'], ['Adjust the gear lever and its links', 'गियर लिभर र लिङ्केज'], ['Fill with new gearbox oil', 'नयाँ गियर तेल']],
      clip: 'gearbox', shots: ['gearbox', 'gearbox-out'], also: ['clutch', 'suspension'] },
    { id: 'brakes', group: 'under', on: ['hiace', 'car', 'ev'], name: ['Brakes', 'ब्रेक'], time: ['2 to 4 hours', '२ देखि ४ घण्टा'],
      lead: ['A loaded vehicle needs strong brakes, especially on long downhill roads. We check the whole brake system, from the brake pads to the brake booster.', 'लामो ओरालोमा लोड भएको गाडीलाई पूरै ब्रेक चाहिन्छ। प्याडदेखि पेडलपछाडिको बुस्टरसम्म पूरै प्रणाली जाँच्छौँ।'],
      signs: [['The brake pedal feels soft or goes all the way down', 'पेडल नरम हुने वा भुइँसम्म जाने'], ['The brake pedal is hard and the vehicle takes longer to stop', 'पेडल कडा हुने र गाडी ढिलो रोकिने'], ['You hear squealing or scraping', 'चिच्याउने वा घोटिने आवाज आउने'], ['The vehicle pulls to one side when you brake', 'एकातिर तान्ने']],
      work: [['Replace brake pads, shoes, discs and drums', 'प्याड, सु, डिस्क र ड्रम'], ['Repair the brake booster and master cylinder', 'ब्रेक बुस्टर र मास्टर सिलिन्डर'], ['Change the brake fluid and remove air', 'ब्रेक फ्लुइड र हावा निकाल्ने'], ['Adjust the handbrake', 'ह्यान्डब्रेक मिलाउने']],
      clip: 'brakes', shots: ['wheel-off', 'wheels-off'], also: ['tyres', 'suspension'],
      warn: ['Does the brake pedal go all the way down? Do not drive the vehicle. Call us.', 'पेडल भुइँसम्म जान्छ? गाडी नचलाउनुहोस्, हामीलाई फोन गर्नुहोस्।'] },
    { id: 'suspension', group: 'under', on: ['hiace', 'car', 'ev'], name: ['Suspension and steering', 'सस्पेन्सन र स्टेरिङ'], time: ['Half a day to 1 day', 'आधादेखि १ दिन'],
      lead: ['Rough roads wear out the springs and joints. We lift the vehicle on our steel ramp so we can check every part from below.', 'खाल्डाखुल्डीले बुस, जोर्नी र स्प्रिङ बिगार्छ। सबै एकैपटक देखिने गरी गाडीलाई फलामे र्‍याम्पमा चढाउँछौँ।'],
      signs: [['You hear knocking when you drive over bumps', 'खाल्डोमा ढकढक आवाज आउने'], ['The vehicle leans to one side or sits low at the back', 'गाडी ढल्कने वा पछाडि होचो देखिने'], ['The steering feels loose or the vehicle does not stay straight', 'स्टेरिङ खुकुलो हुने'], ['The vehicle keeps bouncing after a bump', 'खाल्डो नाघेपछि पनि उफ्रिरहने']],
      work: [['Replace shock absorbers and leaf springs', 'सक एब्जर्बर र पाता स्प्रिङ'], ['Replace bushes and ball joints', 'बुस र बल जोइन्ट'], ['Repair the steering rack and tie rods', 'स्टेरिङ र्‍याक र टाइ रड'], ['Replace wheel bearings', 'पाङ्ग्राको बेयरिङ']],
      clip: 'underneath', shots: ['ramp', 'on-ramp'], also: ['tyres', 'brakes'] },
    { id: 'tyres', group: 'under', on: ['hiace', 'car', 'ev'], name: ['Tyres and wheels', 'टायर र पाङ्ग्रा'], time: ['1 to 2 hours', '१ देखि २ घण्टा'],
      lead: ['We fix punctures and replace worn tyres. If a tyre is wearing on one side, we also find the reason.', 'पन्चर, खिइएको टायर वा एकातिर मात्र खिइने समस्या। टायर फेर्छौँ र किन खिइयो भन्ने पनि हेर्छौँ।'],
      signs: [['The tyre is worn smooth, or worn on one side', 'बुट्टा खिइएको वा एक छेउ मात्र खिइएको'], ['The tyre loses air every few days', 'केही दिनमै हावा घट्ने'], ['The steering wheel shakes when you drive fast', 'गति बढ्दा स्टेरिङ थर्कने'], ['There are cracks or bulges on the side of the tyre', 'छेउमा चर्किएको वा फुलेको']],
      work: [['Repair punctures', 'पन्चर टाल्ने'], ['Change tyres and swap their positions', 'टायर फेर्ने र साट्ने'], ['Set the right air pressure for your load', 'लोडअनुसार हावा मिलाउने'], ['Check the spare wheel', 'जगेडा पाङ्ग्रा जाँच']],
      clip: 'tyres', shots: ['tread', 'wheels-off'], also: ['suspension', 'brakes'] },

    { id: 'engine', group: 'drive', on: ['hiace', 'car'], name: ['Engine', 'इन्जिन'], time: ['1 to 3 days', '१ देखि ३ दिन'],
      lead: ['We fix engines that are hard to start, smoke, overheat or lose power uphill. We find the cause first, before we open the engine.', 'स्टार्ट हुन गाह्रो, धुवाँ, तात्ने वा उकालोमा नतान्ने। केही खोल्नुअघि कारण पत्ता लगाउँछौँ।'],
      signs: [['The engine is hard to start on cold mornings', 'चिसो बिहान स्टार्ट हुन गाह्रो'], ['Black, white or blue smoke comes out', 'कालो, सेतो वा निलो धुवाँ'], ['The temperature gauge goes too high', 'तापक्रमको सुई माथि जाने'], ['The vehicle has less power when it is full', 'लोडमा शक्ति कम हुने']],
      work: [['Repair the diesel system and injectors', 'डिजेल प्रणाली र इन्जेक्टर'], ['Repair the radiator, water pump and hoses', 'रेडिएटर, वाटर पम्प र पाइप'], ['Check belts and engine timing', 'बेल्ट र टाइमिङ'], ['Replace the head gasket or rebuild the engine', 'हेड ग्यास्केट र पूरै ओभरहल']],
      clip: 'engine', img: 'engine-parts', shots: ['engine-parts', 'bay-stripped'], also: ['service', 'clutch'],
      warn: ['Is the engine too hot? Stop the vehicle, let it cool down and call us. Do not open the radiator cap while it is hot.', 'तापक्रम रातोमा पुग्यो? रोक्नुहोस्, चिसो हुन दिनुहोस् र फोन गर्नुहोस्। तातो हुँदा रेडिएटरको बिर्को नखोल्नुहोस्।'] },
    { id: 'service', group: 'drive', on: ['hiace', 'car', 'ev'], name: ['Servicing and check-up', 'सर्भिसिङ र जाँच'], time: ['2 to 4 hours', '२ देखि ४ घण्टा'],
      lead: ['We change the oil and filters and check the whole vehicle. Do this before a long trip, or after you buy a used vehicle.', 'तेल, फिल्टर र गाडीमुनिको राम्रो जाँच। लामो यात्राअघि वा पुरानो गाडी किनेपछि गराउनुहोस्।'],
      signsH: ['When to get a service', 'सर्भिसिङ कहिले गर्ने'],
      signs: [['It has been a long time since the last oil change', 'तेल फेरेको धेरै भयो'], ['You are going on a long trip', 'लामो यात्रा आउँदै छ'], ['You are buying or selling a vehicle', 'गाडी किन्दै वा बेच्दै हुनुहुन्छ'], ['You hear a new noise and do not know the cause', 'कहाँबाट आएको थाहा नहुने नयाँ आवाज']],
      work: [['Change the engine oil and oil filter', 'इन्जिन तेल र तेल फिल्टर'], ['Change the air and fuel filters', 'हावा र इन्धन फिल्टर'], ['Check the coolant, brake fluid and other fluids', 'कुलेन्ट, ब्रेक र अन्य फ्लुइड'], ['Check brakes, tyres, lights and leaks', 'ब्रेक, टायर, बत्ती र चुहावट']],
      clip: 'underneath', shots: ['on-ramp', 'engine-bay'], also: ['engine', 'wash'] },
    { id: 'ac', group: 'drive', on: ['hiace', 'car', 'ev'], name: ['Air conditioning', 'एसी'], time: ['2 to 4 hours', '२ देखि ४ घण्टा'],
      lead: ['If the vehicle does not get cool, we check the AC gas, the fan and the cooling unit. If the fault is behind the dashboard, we open it and repair it.', 'पछाडिका यात्रुले पहिले थाहा पाउँछन्। ग्यास, ब्लोअर र कुलिङ बक्स जाँच्छौँ, चाहिए ड्यासबोर्ड पनि खोल्छौँ।'],
      signs: [['The back seats do not get cool', 'पछाडिका सिटमा चिसो नपुग्ने'], ['There is a bad smell when you turn on the AC', 'चलाउनेबित्तिकै गन्हाउने'], ['Water drips inside the vehicle', 'गाडीभित्र पानी चुहिने'], ['The AC fan is noisy', 'ब्लोअरबाट आवाज आउने']],
      work: [['Check the AC gas and find leaks', 'ग्यास प्रेसर र चुहावट जाँच'], ['Repair the compressor and belt', 'कम्प्रेसर र बेल्ट'], ['Clean the fan, cooling coil and drain', 'ब्लोअर, कुलिङ कोइल र ड्रेन'], ['Clean the cabin filter and roof vents', 'क्याबिन फिल्टर र छतका भेन्ट']],
      img: 'heater-box', shots: ['dash-out', 'bay-stripped'], also: ['electrical', 'service'] },
    { id: 'electrical', group: 'drive', on: ['hiace', 'car', 'ev'], name: ['Electrical and lights', 'बिजुली र बत्ती'], time: ['2 hours to 1 day', '२ घण्टादेखि १ दिन'],
      lead: ['We fix dead batteries, weak lights and fuses that keep blowing. We trace the wires until we find the fault, even behind the dashboard.', 'ब्याट्री डाउन, बत्ती मधुरो वा फ्युज गइरहने। ड्यासबोर्डपछाडिसम्म वायर पछ्याएर समस्या भेट्छौँ।'],
      signs: [['The battery is dead in the morning', 'बिहान ब्याट्री डाउन हुने'], ['The lights are weak or flicker', 'बत्ती मधुरो हुने वा झिमझिम गर्ने'], ['The same fuse keeps blowing', 'फ्युज बारम्बार जाने'], ['A warning light stays on', 'चेतावनी बत्ती बलिरहने']],
      work: [['Repair the battery, alternator and starter', 'ब्याट्री, अल्टरनेटर र स्टार्टर'], ['Repair headlights, indicators and horn', 'हेडलाइट, इन्डिकेटर र हर्न'], ['Repair wiring and the fuse box', 'वायरिङ र फ्युज बक्स'], ['Repair wipers, windows and central locking', 'वाइपर, झ्याल र सेन्ट्रल लक']],
      clip: 'wiring', shots: ['dash-out', 'bay-stripped'], also: ['ac', 'ev'] },
    { id: 'ev', group: 'drive', on: ['ev'], parts: ['battery', 'motor', 'charging'], name: ['Electric vehicles (EV)', 'विद्युतीय गाडी'], time: ['Half a day for a check', 'जाँच्न आधा दिन'],
      lead: ['We check the battery and fix motor and charging problems. Tell us your vehicle model when you book, so we can prepare.', 'ब्याट्री जाँच, मोटर र कन्ट्रोलरको समस्या, चार्जिङको समस्या। बुक गर्दा मोडेल बताउनुहोस्, हामी तयारी गर्छौँ।'],
      signs: [['The vehicle does not go as far on one charge', 'पहिलेभन्दा कम दुरी जाने'], ['Charging is slow or does not start', 'ढिलो चार्ज हुने वा चार्जर नजोडिने'], ['The vehicle jerks or whines when you start moving', 'हिँडाउँदा झट्का वा आवाज आउने'], ['A battery warning shows on the dashboard', 'ड्यासमा ब्याट्रीको चेतावनी']],
      work: [['Check the health of the battery', 'ब्याट्री प्याकको अवस्था जाँच'], ['Repair the motor and its controller', 'मोटर र कन्ट्रोलर'], ['Repair the charging port and cable', 'चार्जिङ पोर्ट र केबल'], ['Check the battery cooling system', 'ब्याट्री कुलिङ']],
      clip: 'ev', shots: ['paint-done', 'wash'], also: ['electrical', 'brakes'],
      warn: ['Orange cables carry high voltage. Never touch or cut them.', 'सुन्तला रङका केबलमा उच्च भोल्टेज हुन्छ। नछुनुहोस्, नकाट्नुहोस्।'] },

    { id: 'body', group: 'outside', on: ['hiace', 'car', 'ev'], name: ['Body and dent repair', 'बडी र डेन्टिङ'], time: ['1 to 5 days', '१ देखि ५ दिन'],
      lead: ['We repair everything from one dented door to a full body rebuild. We straighten the metal, cut out rust and shape the panel by hand.', 'कुच्चिएको ढोकादेखि पूरै बडी मर्मतसम्म। पाता सोझ्याउँछौँ, खिया काट्छौँ र हातैले आकार मिलाउँछौँ।'],
      signs: [['The body has dents or scrapes', 'कुच्चिएको वा कोरिएको'], ['There is rust near the wheels, doors or floor', 'पाङ्ग्रा, ढोका वा भुइँ वरिपरि खिया'], ['A door does not close properly', 'ढोका राम्ररी नलाग्ने'], ['Water gets inside the vehicle', 'भित्र पानी पस्ने']],
      work: [['Remove dents and straighten panels', 'डेन्टिङ र पाता सोझ्याउने'], ['Cut out rust and weld new metal', 'खिया काट्ने र वेल्डिङ'], ['Fill and smooth the surface', 'पुटिन र घोट्ने काम'], ['Repair bumpers, doors and the roof rack', 'बम्पर, ढोका र छतको क्यारियर']],
      clip: 'sanding', shots: ['clip:crash-van', 'door-panel', 'polishing'], also: ['paint', 'glass'] },
    { id: 'paint', group: 'outside', on: ['hiace', 'car', 'ev'], name: ['Painting', 'रङ'], time: ['2 to 7 days', '२ देखि ७ दिन'],
      lead: ['We paint one panel or the whole vehicle, in the same colour or a new one. All the work is done in our own workshop.', 'एउटा प्यानल वा पूरै गाडी, पुरानै रङ वा नयाँ रङमा। छोप्ने, प्राइमर लगाउने र रङ छर्कने काम हाम्रै वर्कशपमा हुन्छ।'],
      signsH: ['When to repaint', 'रङ कहिले लगाउने'],
      signs: [['The paint is faded or peeling', 'रङ उडेको वा उप्किएको'], ['Scratches go down to the metal', 'पातासम्म पुगेको कोराइ'], ['Some panels are a different colour', 'प्यानलको रङ नमिलेको'], ['You want your company colours on the vehicle', 'आफ्नो कम्पनीको रङ चाहिएको']],
      work: [['Clean and cover the vehicle before painting', 'छोप्ने र सतह तयार पार्ने'], ['Apply primer, the first coat', 'प्राइमर'], ['Match the colour and spray the paint', 'रङ मिलाउने र छर्कने'], ['Apply a clear top coat and polish', 'क्लियर कोट र पोलिस']],
      clip: 'van-respray', shots: ['paint-masked', 'paint-primer', 'paint-done'], also: ['body', 'wash'] },
    { id: 'glass', group: 'outside', on: ['hiace', 'car', 'ev'], name: ['Windscreen and glass', 'सिसा'], time: ['Half a day', 'आधा दिन'],
      lead: ['A small crack can grow quickly on rough roads. We remove the old glass, clean the frame, then fit and seal the new glass.', 'चर्किएको सिसा खराब बाटोमा झन् चर्कन्छ। पुरानो सिसा निकालेर फ्रेम सफा गर्छौँ र नयाँ टाँस्छौँ।'],
      signs: [['A crack in the glass is getting bigger', 'बढ्दै गएको चर्को'], ['Water leaks in around the glass', 'किनाराबाट पानी चुहिने'], ['You hear wind noise when you drive fast', 'गतिमा हावाको आवाज आउने'], ['A side or back window is broken', 'छेउ वा पछाडिको सिसा फुटेको']],
      work: [['Replace the windscreen', 'अगाडिको सिसा निकाल्ने र जडान'], ['Replace side and back windows', 'छेउ र पछाडिको सिसा'], ['Fit new rubber and sealant', 'नयाँ रबर र सिलेन्ट'], ['Replace mirrors', 'ऐना']],
      clip: 'windscreen', shots: ['bay-stripped', 'van-painted'], also: ['body', 'paint'] },
    { id: 'wash', group: 'outside', on: ['hiace', 'car', 'ev'], name: ['Car wash', 'कार वास'], time: ['About 1 hour', 'करिब १ घण्टा'],
      lead: ['We wash your vehicle by hand, from the roof to the wheels, at any time of day or night.', 'छतदेखि पाङ्ग्रासम्म हातैले, दिन होस् वा रात। अन्तिम यात्रापछि ल्याउनुहोस्, पहिलो यात्रामा सफा गाडी लैजानुहोस्।'],
      signsH: ['When to wash your vehicle', 'कहिले धुने'],
      signs: [['Before you pick up passengers', 'यात्रु लिनुअघि'], ['After driving on muddy or dusty roads', 'हिलो वा धुलो बाटोपछि'], ['Before painting or body repair', 'रङ वा बडीको कामअघि'], ['After a repair', 'मर्मत सकिएपछि']],
      work: [['Wash and rinse the outside', 'बाहिरी भाग धुने र पखाल्ने'], ['Clean the wheels and wheel arches', 'पाङ्ग्रा र पाङ्ग्राको खोल'], ['Clean the windows and mirrors', 'झ्याल र ऐना'], ['Clean the floor, seats and dashboard', 'भुइँ, सिट र ड्यासबोर्ड']],
      clip: 'wash-bay', img: 'wash', shots: ['wash', 'clip:washing', 'van-painted'], also: ['paint', 'service'] }
  ];

  // Extra page text, merged into the dictionaries in store.js. [English, Nepali]
  const PAGE = {
    allServices: ['All services', 'सबै सेवा'],
    finderH: ['Where is the problem?', 'समस्या कहाँ छ?'], playClip: ['Play video', 'भिडियो चलाउनुहोस्'], vanPhoto: ['Vehicle photos:', 'गाडीका फोटो:'], vanEdited: ['(edited)', '(सम्पादित)'], seeJob: ['See details', 'यो काम हेर्नुहोस्'],
    recentH: ['Inside the workshop', 'वर्कशपभित्र'], recentP: ['Short videos of real repairs in our workshop.', 'हाम्रै यार्डका वास्तविक कामका छोटा भिडियो।'],
    nightH: ['Open all night', 'रातभर खुला'], knowMore: ['See our workshop', 'वर्कशप हेर्नुहोस्'],
    haveH: ['Is your vehicle already with us?', 'गाडी हामीकहाँ छ?'], haveP: ['Use your booking number to check the progress of the repair.', 'काम नम्बरबाट काम कहाँ पुग्यो हेर्नुहोस्।'],
    servicesP: ['Choose a service to see the warning signs, the work we do and how long it usually takes.', 'चौध किसिमका काम, एउटै यार्ड। लक्षण, हामी के गर्छौँ र कति समय लाग्छ हेर्न काम खोल्नुहोस्।'],
    signsH: ['Signs of a problem', 'यी लक्षण हेर्नुहोस्'], doH: ['What we do', 'हामी के गर्छौँ'], takes: ['Usually takes', 'सामान्यतया लाग्ने समय'],
    jobsH: ['Photos from our workshop', 'हाम्रो वर्कशपबाट'], alsoSee: ['Related services', 'प्रायः सँगै गरिने काम'],
    unsureH: ['Not sure what is wrong?', 'के बिग्रियो थाहा छैन?'], unsureP: ['Book a check-up, or call us and tell us what you hear, see or feel.', 'जाँच बुक गर्नुहोस्, वा फोन गरेर आवाज कस्तो छ भन्नुहोस्।'],
    videosH: ['More videos from our workshop', 'यार्डका थप दृश्य'], crewH: ['Our team', 'हाम्रो टोली'],
    t_home: ['Toyota HiAce, car and EV repair in Pokhara', 'पोखरामा टोयोटा हाइएस, कार र ईभी मर्मत']
  };

  const flat = { en: {}, ne: {} };
  const put = (k, pair) => { flat.en[k] = pair[0]; flat.ne[k] = pair[1]; };
  Object.keys(PAGE).forEach(k => put(k, PAGE[k]));
  Object.keys(GROUPS).forEach(k => put('g.' + k, GROUPS[k]));
  Object.keys(PHOTO).forEach(k => put('p.' + k, PHOTO[k][1]));
  Object.keys(CLIP).forEach(k => put('c.' + k, CLIP[k][1]));
  S.forEach(s => {
    ['name', 'time', 'lead', 'warn', 'signsH'].forEach(f => s[f] && put(`${s.id}.${f}`, s[f]));
    ['signs', 'work'].forEach(f => s[f].forEach((x, i) => put(`${s.id}.${f}.${i}`, x)));
  });
  root.BAC_CONTENT = { SERVICES: S, GROUPS, PHOTO, CLIP, TEXT: flat };
})(typeof window === 'undefined' ? globalThis : window);
