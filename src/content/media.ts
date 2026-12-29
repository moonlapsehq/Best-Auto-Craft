// The photos and clips that ship with the site, and which service each one starts on.
// Once the site runs, a service's media is edited in the admin dashboard.
import type { Pair } from './types.ts';
import type { ServiceId } from './services.ts';

// y: the height, in percent, that stays in view when the photo is cropped.
export const PHOTO: Record<string, { alt: string; caption: Pair; y: number }> = {
  "clutch-housing": { alt: "The bell housing with the clutch removed", caption: ["Inside the clutch housing","क्लच बस्ने हाउजिङको भित्री भाग"], y: 40 },
  "gearbox-out": { alt: "A complete gearbox on the workshop floor", caption: ["A gearbox removed from a van","गाडीबाट निकालिएको गियरबक्स"], y: 45 },
  "gearbox": { alt: "Gearbox taken apart on the workshop floor", caption: ["Gearbox parts ready to be checked","जाँच्न तयार गियर र साफ्ट"], y: 45 },
  "wheels-off": { alt: "White Toyota HiAce in the workshop with its front wheels removed", caption: ["A van with its front wheels removed","अगाडिका पाङ्ग्रा खोलेर राखिएको गाडी"], y: 22 },
  "wheel-off": { alt: "A Toyota HiAce shell with a front wheel removed and the hub showing", caption: ["A wheel removed so we can check the hub","पाङ्ग्रा खोलेपछि देखिने हब"], y: 45 },
  "tread": { alt: "A pickup front tyre with deep tread, a man working behind it", caption: ["Checking the parts around the tyre","टायरसँगै जोडिएका पार्ट जाँच्दै"], y: 40 },
  "ramp": { alt: "A Toyota HiAce up on the blue steel ramp", caption: ["A van on our steel ramp","फलामे र्‍याम्पमाथि टोयोटा हाइएस"], y: 35 },
  "on-ramp": { alt: "A silver Toyota HiAce on the blue steel ramp at night", caption: ["A van on our ramp at night","राति र्‍याम्पमा काम हुँदै"], y: 35 },
  "engine-parts": { alt: "Mechanics working on an engine block with the pistons and camshafts laid out", caption: ["Engine parts laid out during a rebuild","ओभरहलका लागि खोलिएका इन्जिनका पार्ट"], y: 50 },
  "engine-bay": { alt: "Toyota HiAce with its bonnet open while a mechanic works from the door", caption: ["Checking an engine with the bonnet open","बोनेट खोलेर इन्जिन जाँच्दै"], y: 45 },
  "bay-stripped": { alt: "The front of a van with the grille removed and the bay open", caption: ["The front grille removed for repair","अगाडिको भाग पुग्न ग्रिल खोलिएको"], y: 45 },
  "heater-box": { alt: "The heater and air conditioning box lifted out of a dashboard", caption: ["The heater and AC unit removed from the dashboard","ड्यासबोर्डबाट निकालिएको हिटर र एसी बक्स"], y: 60 },
  "dash-out": { alt: "A mechanic under a removed dashboard with the wiring exposed", caption: ["Checking the wiring behind the dashboard","ड्यासबोर्ड खोलेर वायरिङ हेर्दै"], y: 45 },
  "door-panel": { alt: "A mechanic smoothing a long body panel by hand", caption: ["Smoothing a body panel by hand","हातैले प्यानल घोट्दै"], y: 45 },
  "polishing": { alt: "Mechanic in a Best Auto Craft hoodie sanding a front wing", caption: ["Smoothing a repaired front panel","अगाडिको विङमा पुटिन मिलाउँदै"], y: 72 },
  "paint-masked": { alt: "A small electric car masked before painting", caption: ["Covered and ready for painting","छोपेर तयार पारिएको"], y: 28 },
  "paint-primer": { alt: "The same car in white primer", caption: ["After the first coat (primer)","प्राइमर लगाएपछि"], y: 28 },
  "paint-done": { alt: "The same car finished in dark green", caption: ["The finished car in green","हरियो रङमा तयार"], y: 40 },
  "van-painted": { alt: "A Toyota HiAce front end in fresh white paint, painter beside it", caption: ["A Toyota HiAce with new white paint","टोयोटा हाइएसमा नयाँ सेतो रङ"], y: 42 },
  "wash": { alt: "A white van being washed by hand in the yard, suds on the ground", caption: ["Washing a van by hand","यार्डमा हातैले धुँदै"], y: 28 }
};

export const CLIP: Record<string, { alt: string; caption: Pair; width: number; height: number }> = {
  "clutch": { alt: "Clutch housing and input shaft being worked on", caption: ["Working on the clutch housing","हाउजिङ र इनपुट साफ्टमा काम हुँदै"], width: 540, height: 960 },
  "gearbox": { alt: "A gearbox being opened and its gears lifted out", caption: ["Opening a gearbox to check the gears","गियरबक्स खोलेर गियर निकाल्दै"], width: 540, height: 960 },
  "brakes": { alt: "A brake booster taken apart, with its rubber seal held up", caption: ["Changing the seal in a brake booster","सिल फेर्न खोलिएको ब्रेक बुस्टर"], width: 540, height: 960 },
  "tyres": { alt: "A Toyota HiAce with one front wheel off", caption: ["A Toyota HiAce with one wheel removed","टोयोटा हाइएसको पाङ्ग्रा खोलिएको"], width: 540, height: 960 },
  "wiring": { alt: "A mechanic working under a removed dashboard", caption: ["Finding a wiring fault behind the dashboard","ड्यासबोर्डपछाडिको वायर खोज्दै"], width: 540, height: 960 },
  "ev": { alt: "An electric car with its front panels off and the drive unit showing", caption: ["An electric car opened for repair","अगाडिको भाग खोलिएको विद्युतीय गाडी"], width: 540, height: 960 },
  "sanding": { alt: "Sanding filler on the front wing of a van", caption: ["Smoothing a repaired panel","मर्मत गरिएको विङ घोट्दै"], width: 540, height: 960 },
  "van-respray": { alt: "A painter spraying a covered van silver, then the finished van", caption: ["Painting a van silver","गाडीमा सिल्भर रङ लगाउँदै"], width: 540, height: 676 },
  "engine": { alt: "Mechanics taking a 2KD diesel engine apart and putting it back together", caption: ["Rebuilding a 2KD diesel engine","2KD डिजेल इन्जिन ओभरहल गर्दै"], width: 540, height: 960 },
  "windscreen": { alt: "Two men lifting a windscreen from a Toyota HiAce", caption: ["Removing a Toyota HiAce windscreen","टोयोटा हाइएसको अगाडिको सिसा निकाल्दै"], width: 540, height: 960 },
  "wash-bay": { alt: "Two vans in the wash bay at night, spray in the air and a worker beside them", caption: ["Washing vans in our wash bay","वासिङ बेमा गाडी धुँदै"], width: 540, height: 960 },
  "underneath": { alt: "Two mechanics working under a van on the ramp", caption: ["Two mechanics working under a van","एउटै गाडीमुनि दुई मेकानिक"], width: 540, height: 960 },
  "yard": { alt: "Vans parked in the yard and under the workshop roof", caption: ["A look around our workshop","यार्डको एक झलक"], width: 540, height: 960 }
};

export const SEED_MEDIA: Record<ServiceId, { photos: string[]; video: string | null }> = {
  clutch: { photos: ["clutch-housing","gearbox-out"], video: "clutch" },
  gearbox: { photos: ["gearbox","gearbox-out"], video: "gearbox" },
  brakes: { photos: ["wheel-off","wheels-off"], video: "brakes" },
  suspension: { photos: ["ramp","on-ramp"], video: "underneath" },
  tyres: { photos: ["tread","wheels-off"], video: "tyres" },
  engine: { photos: ["engine-parts","bay-stripped"], video: "engine" },
  service: { photos: ["on-ramp","engine-bay"], video: "underneath" },
  ac: { photos: ["heater-box","dash-out","bay-stripped"], video: null },
  electrical: { photos: ["dash-out","bay-stripped"], video: "wiring" },
  ev: { photos: ["paint-done","wash"], video: "ev" },
  body: { photos: ["door-panel","polishing"], video: "sanding" },
  paint: { photos: ["paint-masked","paint-primer","paint-done"], video: "van-respray" },
  glass: { photos: ["bay-stripped","van-painted"], video: "windscreen" },
  wash: { photos: ["wash","van-painted"], video: "wash-bay" }
};
