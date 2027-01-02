// Questions people ask search and answer engines, answered only from facts already on the site.
import type { Service } from '../content/services.ts';
import { pick } from '../content/text.ts';
import type { Lang, Pair, Ride } from '../content/types.ts';

export interface Question { q: string; a: string }
type Both = { q: Pair; a: Pair };
const say = (lang: Lang, list: Both[]): Question[] => list.map(x => ({ q: pick(lang, x.q), a: pick(lang, x.a) }));

export const homeFaq = (lang: Lang) => say(lang, [
  { q: ['Where is Best Auto Craft?', 'बेस्ट अटो क्राफ्ट कहाँ छ?'],
    a: ['Best Auto Craft is at Prithvi Chowk in Pokhara-9, Kaski, Nepal, next to the Transport Office.', 'बेस्ट अटो क्राफ्ट कास्कीको पोखरा-९, पृथ्वीचोकमा यातायात कार्यालयसँगै छ।'] },
  { q: ['Is there a vehicle workshop open in the evening in Pokhara?', 'पोखरामा बेलुका खुला वर्कशप छ?'],
    a: ['Yes. Best Auto Craft is open from 7 AM to 11 PM every day. If your vehicle breaks down in the evening, call 985-6063877.', 'छ। बेस्ट अटो क्राफ्ट हरेक दिन बिहान ७ देखि राति ११ बजेसम्म खुला छ। बेलुका गाडी बिग्रियो भने 985-6063877 मा फोन गर्नुहोस्।'] },
  { q: ['Which vehicles do you repair?', 'कस्ता गाडी मर्मत गर्नुहुन्छ?'],
    a: ['We repair Toyota HiAce vans, cars and electric vehicles: engines, gearboxes, brakes, suspension, electrical systems, body and paint.', 'हामी टोयोटा हाइएस, कार र विद्युतीय गाडीको इन्जिन, गियरबक्स, ब्रेक, सस्पेन्सन, विद्युतीय प्रणाली, बडी र रङको काम गर्छौँ।'] },
  { q: ['How do I know when my vehicle is ready?', 'गाडी तयार भयो कि भएन कसरी थाहा पाउने?'],
    a: ['Open “Track your vehicle” on this website and enter your number plate. It shows if the vehicle is booked, being checked, being repaired, on a test drive or ready.', 'यस वेबसाइटको “गाडीको अवस्था” पेजमा नम्बर प्लेट लेख्नुहोस्। गाडी दर्ता, जाँच, मर्मत, रोड टेस्ट वा तयार कुन चरणमा छ देखिन्छ।'] }
]);

const RIDES: Record<Ride, Pair> = { hiace: ['Toyota HiAce vans', 'टोयोटा हाइएस'], car: ['cars', 'कार'], ev: ['electric vehicles', 'विद्युतीय गाडी'] };
const join = (words: string[], and: string) => words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${and} ${words.at(-1)}`;
/** Lower-case start, but not for words like AC. */
const small = (x: string) => /^[A-Z][a-z ]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
/** How each service reads in the middle of a sentence. */
const WORK: Record<Service['id'], string> = {
  clutch: 'clutch repair', gearbox: 'gearbox repair', brakes: 'brake repair', suspension: 'suspension repair', tyres: 'tyre work', engine: 'engine repair', service: 'a full service',
  ac: 'AC repair', electrical: 'electrical repair', ev: 'EV repair', body: 'body repair', paint: 'vehicle painting', glass: 'glass replacement', wash: 'a vehicle wash'
};

/** Services worded the way people search. */
const SERVICE_TITLE: Record<Service['id'], string> = {
  clutch: 'Clutch repair', gearbox: 'Gearbox repair', brakes: 'Brake repair', suspension: 'Suspension and steering repair', tyres: 'Tyre and wheel repair', engine: 'Engine repair', service: 'Vehicle servicing and check-up',
  ac: 'Car and van AC repair', electrical: 'Auto electrical repair', ev: 'Electric vehicle (EV) repair', body: 'Body and dent repair', paint: 'Car and van painting', glass: 'Windscreen and glass replacement', wash: 'Car and van wash'
};

/** The heading and the page title of a service. */
export const serviceHeading = (s: Service): Pair => [`${SERVICE_TITLE[s.id]} in Pokhara`, `पोखरामा ${s.name[1]} सेवा`];

export function serviceFaq(lang: Lang, s: Service, usual: Pair): Question[] {
  const work = WORK[s.id], naam = s.name[1], [time, samaya] = usual;
  const signs = (i: 0 | 1) => s.signs.map(x => x[i]);
  return say(lang, [
    { q: [`How long does ${work} take in Pokhara?`, `${naam}: काममा कति समय लाग्छ?`],
      a: [`At Best Auto Craft it usually takes ${small(time)}.`, `बेस्ट अटो क्राफ्टमा सामान्यतया ${samaya} लाग्छ।`] },
    { q: [`When do I need ${work}?`, `${naam}: काम कहिले गराउने?`],
      a: [`Common signs: ${signs(0).map(small).join('; ')}.`, `यी लक्षण देखिएमा: ${signs(1).join('; ')}।`] },
    { q: [`Which vehicles is this for?`, `कुन गाडीका लागि हो?`],
      a: [`We do ${work} for ${join(s.on.map(r => RIDES[r][0]), 'and')}.`, `यो काम ${join(s.on.map(r => RIDES[r][1]), 'र')}का लागि हो।`] },
    { q: [`Where can I get ${work} in Pokhara, and when?`, `पोखरामा यो काम कहाँ र कहिले गराउन सकिन्छ?`],
      a: ['At Best Auto Craft, Prithvi Chowk, Pokhara-9, next to the Transport Office. We are open from 7 AM to 11 PM every day. Call 985-6063877 or book a time online.', 'पोखरा-९, पृथ्वीचोकमा यातायात कार्यालयसँगै रहेको बेस्ट अटो क्राफ्टमा, हरेक दिन बिहान ७ देखि राति ११ बजेसम्म। 985-6063877 मा फोन गर्नुहोस् वा अनलाइन समय बुक गर्नुहोस्।'] }
  ]);
}
