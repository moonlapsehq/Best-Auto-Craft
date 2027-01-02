// The privacy policy and the terms: [English, Nepali]. Every line describes what the site really does.
// If the site starts to take payments, use analytics or save anything new, change the text here and LEGAL_UPDATED.
import { TEXT } from './text.ts';
import type { Pair } from './types.ts';

export const LEGAL_UPDATED = '2027-01-02';
export type LegalPath = '/privacy' | '/terms';

/** In `body`, a pair is a paragraph and a list of pairs is a bullet list. */
interface Doc { title: Pair; desc: Pair; intro: Pair; sections: { h: Pair; body: (Pair | Pair[])[] }[] }

export const LEGAL: Record<LegalPath, Doc> = {
  '/privacy': {
    title: TEXT.privacy,
    desc: ['What Best Auto Craft, Pokhara saves when you book a visit, who can see it on the tracking page, and how to have it corrected or deleted.',
      'समय बुक गर्दा बेस्ट अटो क्राफ्ट, पोखराले कुन विवरण राख्छ, त्यो कसले देख्छ, र कसरी सच्याउन वा मेटाउन भन्ने।'],
    intro: ['You can read this website without giving us any details. This page explains what we save when you book a visit, who can see it, and how to ask us about it.',
      'कुनै विवरण नदिई यो वेबसाइट हेर्न सकिन्छ। समय बुक गर्दा हामी के राख्छौँ, त्यो कसले देख्छ र त्यसबारे हामीलाई कसरी सोध्ने भन्ने कुरा यहाँ लेखिएको छ।'],
    sections: [
      { h: ['Details you give us', 'तपाईंले दिने विवरण'], body: [
        ['When you book a visit, the website saves these in our database:', 'समय बुक गर्दा वेबसाइटले यी कुरा हाम्रो डाटाबेसमा राख्छ:'],
        [
          ['your name and mobile number', 'तपाईंको नाम र मोबाइल नम्बर'],
          ['your number plate and type of vehicle', 'गाडीको नम्बर प्लेट र किसिम'],
          ['the work you want, and the day and time you chose', 'चाहिएको काम, र तपाईंले छानेको दिन र समय']
        ],
        ['If you call us or come without booking, our staff may save the same details, with a note about the repair.', 'फोन गर्नुभयो वा बुक नगरी आउनुभयो भने पनि हाम्रा कर्मचारीले यिनै विवरण र मर्मतसम्बन्धी टिपोट राख्न सक्छन्।']
      ] },
      { h: ['How we use them', 'हामी के का लागि प्रयोग गर्छौँ'], body: [
        [
          ['to confirm your booking and keep a place for your vehicle', 'बुकिङ पक्का गर्न र गाडीका लागि ठाउँ राख्न'],
          ['to call or message you about the repair', 'मर्मतबारे तपाईंलाई फोन वा सन्देश गर्न'],
          ['to show the progress of the repair on the tracking page', 'मर्मत कहाँ पुग्यो भनेर वेबसाइटमा देखाउन']
        ],
        ['We do not sell your details.', 'हामी तपाईंको विवरण बेच्दैनौँ।']
      ] },
      { h: ['What others can see on the tracking page', 'गाडीको अवस्था पेजमा अरूले के देख्छन्'], body: [
        ['While your vehicle is with us, anyone who knows the number plate can enter it and see the type of vehicle, the work and the current step. Your name, mobile number and our notes are never shown there.',
          'गाडी हामीकहाँ रहँदा नम्बर प्लेट थाहा भएको जोसुकैले त्यो नम्बर हालेर गाडीको किसिम, काम र अहिलेको चरण हेर्न सक्छ। तपाईंको नाम, मोबाइल नम्बर र हाम्रा टिपोट त्यहाँ कहिल्यै देखिँदैनन्।'],
        ['Before we confirm a booking, the page only says that we have received it. When you collect the vehicle, it is taken off the tracking page.',
          'बुकिङ पक्का हुनुअघि त्यहाँ बुकिङ आएको छ भन्ने मात्र देखिन्छ। गाडी लगेपछि त्यो पेजबाट हटाइन्छ।'],
        ['The number plate you search for becomes part of the page address, so it stays in your browser history.', 'तपाईंले खोजेको नम्बर प्लेट पेजको ठेगानामा जोडिन्छ, त्यसैले त्यो ब्राउजरको हिस्ट्रीमा रहन्छ।']
      ] },
      { h: ['WhatsApp', 'ह्वाट्सएप'], body: [
        ['Your booking may also reach us as a WhatsApp message: either you send it with the button shown after booking, or the website sends it to our own WhatsApp number. We may use WhatsApp to tell you that the booking is confirmed.',
          'तपाईंको बुकिङ ह्वाट्सएप सन्देशका रूपमा पनि हामीकहाँ आउन सक्छ: बुक गरेपछि देखिने बटनबाट तपाईं आफैँले पठाउनुहुन्छ, वा वेबसाइटले हाम्रै ह्वाट्सएप नम्बरमा पठाउँछ। बुकिङ पक्का भएको खबर पनि हामी ह्वाट्सएपमा दिन सक्छौँ।']
      ] },
      { h: ['How long we keep them', 'कति समय राख्छौँ'], body: [
        ['Bookings and vehicle records are not deleted automatically. They stay until our staff delete them, and you can ask us to do that.', 'बुकिङ र गाडीका विवरण आफैँ मेटिँदैनन्। हाम्रा कर्मचारीले नमेटाएसम्म ती रहन्छन्, र तपाईंले मेटाउन भन्न सक्नुहुन्छ।']
      ] },
      { h: ['Cookies and tracking', 'कुकी र ट्र्याकिङ'], body: [
        ['We do not use advertising or analytics trackers. The only cookie our own site sets is for workshop staff who sign in.', 'हामी विज्ञापन वा एनालिटिक्स ट्र्याकर प्रयोग गर्दैनौँ। हाम्रो साइटले राख्ने एउटै कुकी लगइन गर्ने कर्मचारीका लागि हो।'],
        ['Your browser remembers whether you last looked at the van or the car, until you close the tab. We do not receive this.', 'तपाईंले पछिल्लो पटक भ्यान हेर्नुभयो कि कार भन्ने कुरा ट्याब बन्द नगरेसम्म तपाईंकै ब्राउजरमा रहन्छ। त्यो हामीकहाँ आउँदैन।'],
        ['To stop misuse, the website counts how often one internet address books or searches within a few minutes. This count is not saved in our database.', 'दुरुपयोग रोक्न, एउटै इन्टरनेट ठेगानाबाट केही मिनेटभित्र कति पटक बुक वा खोजी भयो भनेर वेबसाइटले गन्छ। यो गन्ती हाम्रो डाटाबेसमा राखिँदैन।']
      ] },
      { h: ['Other services', 'अन्य सेवाहरू'], body: [
        ['Some things on the site come from other companies, which handle data under their own privacy policies:', 'साइटका केही सुविधा अन्य कम्पनीका हुन्। तिनले आफ्नै गोपनीयता नीतिअनुसार विवरण राख्छन्:'],
        [
          ['Google Maps, for the map on our contact page and for directions', 'गुगल म्याप, सम्पर्क पेजको नक्सा र बाटो हेर्नका लागि'],
          ['WhatsApp, for bookings and messages', 'ह्वाट्सएप, बुकिङ र सन्देशका लागि'],
          ['Facebook, TikTok and YouTube, if you open our pages there', 'फेसबुक, टिकटक र युट्युब, त्यहाँका हाम्रा पेज खोल्नुभयो भने'],
          ['the hosting and security services that deliver this website, which receive your internet address and browser type, as on any website. They may set a cookie for security.', 'यो वेबसाइट चलाउने होस्टिङ र सुरक्षा सेवा। अरू वेबसाइटमा जस्तै तिनले तपाईंको इन्टरनेट ठेगाना र ब्राउजरको किसिम पाउँछन्, र सुरक्षाका लागि कुकी राख्न सक्छन्।']
        ]
      ] },
      { h: ['Your choices', 'तपाईंको अधिकार'], body: [
        ['You can ask us what details of yours we hold, or ask us to correct or delete them. You can also book by phone instead of through the website.', 'हामीसँग तपाईंको कुन विवरण छ भनेर सोध्न, सच्याउन वा मेटाउन भन्न सक्नुहुन्छ। वेबसाइटको सट्टा फोनबाट पनि बुक गर्न सकिन्छ।'],
        ['Our photos and videos show real repairs. If you or your vehicle appear in one and you want it removed, tell us.', 'हाम्रा फोटो र भिडियो वास्तविक मर्मतका हुन्। कुनैमा तपाईं वा तपाईंको गाडी देखिएको छ र हटाउन चाहनुहुन्छ भने हामीलाई भन्नुहोस्।']
      ] },
      { h: ['Changes to this page', 'यस पेजमा परिवर्तन'], body: [
        ['If the way we handle your details changes, we will update this page and the date at the top.', 'विवरण प्रयोग गर्ने तरिका फेरियो भने हामी यो पेज र माथिको मिति अपडेट गर्छौँ।']
      ] }
    ]
  },
  '/terms': {
    title: ['Terms and conditions', 'नियम र सर्तहरू'],
    desc: ['How bookings, repair times, costs and the tracking page work at Best Auto Craft, the vehicle repair workshop at Prithvi Chowk, Pokhara.',
      'पृथ्वीचोक, पोखराको बेस्ट अटो क्राफ्टमा बुकिङ, मर्मतको समय, खर्च र गाडीको अवस्था हेर्ने पेजले कसरी काम गर्छ।'],
    intro: ['These terms apply when you use this website or book a visit at Best Auto Craft, a vehicle repair workshop at Prithvi Chowk, Pokhara-9.',
      'यो वेबसाइट चलाउँदा वा पृथ्वीचोक, पोखरा-९ को गाडी मर्मत वर्कशप बेस्ट अटो क्राफ्टमा समय बुक गर्दा यी सर्त लागू हुन्छन्।'],
    sections: [
      { h: ['Booking a visit', 'समय बुक गर्दा'], body: [
        ['A booking on this website is a request. It is confirmed when we approve it. We may call you to change the time or ask about the work.', 'वेबसाइटबाट गरिएको बुकिङ अनुरोध हो। हामीले स्वीकृत गरेपछि मात्र त्यो पक्का हुन्छ। समय फेर्न वा कामबारे सोध्न हामी तपाईंलाई फोन गर्न सक्छौँ।'],
        ['Please give a correct name, mobile number and number plate, and book only for a vehicle that you own or are allowed to bring.', 'सही नाम, मोबाइल नम्बर र नम्बर प्लेट दिनुहोस्, र आफ्नो वा ल्याउन अनुमति पाएको गाडीका लागि मात्र बुक गर्नुहोस्।'],
        ['If the vehicle cannot be driven, call us instead of booking.', 'गाडी चल्दैन भने बुक गर्नुको सट्टा फोन गर्नुहोस्।']
      ] },
      { h: ['Changing or cancelling', 'समय फेर्ने वा रद्द गर्ने'], body: [
        ['Call us as soon as you can if you cannot come or want another time, so that someone else can use the place.', 'आउन नसक्ने वा अर्को समय चाहिने भए सकेसम्म चाँडो फोन गर्नुहोस्, ताकि त्यो ठाउँ अरूले पाऊन्।']
      ] },
      { h: ['The work and the cost', 'काम र खर्च'], body: [
        ['This website does not show prices. The cost depends on the vehicle, the parts and what we find when we check it. Ask us for the cost before the work starts.', 'यो वेबसाइटमा मूल्य देखाइएको छैन। खर्च गाडी, पार्ट्स र जाँच गर्दा के भेटिन्छ भन्नेमा भर पर्छ। काम सुरु हुनुअघि खर्च सोध्नुहोस्।'],
        ['The signs of a problem described here are general information. They do not replace a check of your vehicle.', 'यहाँ लेखिएका समस्याका लक्षण सामान्य जानकारी हुन्। तिनले गाडीको जाँचको काम गर्दैनन्।']
      ] },
      { h: ['How long it takes', 'लाग्ने समय'], body: [
        ['The times on this website are what the work usually takes. Your repair can take longer, for example if a part has to be ordered or we find another problem.', 'वेबसाइटमा लेखिएको समय त्यो काममा सामान्यतया लाग्ने समय हो। पार्ट्स मगाउनुपर्‍यो वा अर्को समस्या भेटियो भने बढी समय लाग्न सक्छ।']
      ] },
      { h: ['Tracking your vehicle', 'गाडीको अवस्था हेर्दा'], body: [
        ['Our staff update the steps on the tracking page by hand, so it can be a little behind. Call us before you come to collect the vehicle.', 'गाडीको अवस्था हाम्रा कर्मचारी आफैँले अपडेट गर्छन्, त्यसैले त्यो केही ढिलो हुन सक्छ। गाडी लिन आउनुअघि फोन गर्नुहोस्।']
      ] },
      { h: ['Payment', 'भुक्तानी'], body: [
        ['The website does not take payments and never asks for card or wallet details. You agree on how to pay with us at the workshop.', 'वेबसाइटबाट भुक्तानी लिइँदैन, र यसले कार्ड वा वालेटको विवरण कहिल्यै माग्दैन। कसरी भुक्तानी गर्ने भन्ने कुरा वर्कशपमै मिलाइन्छ।']
      ] },
      { h: ['If something is not right', 'केही नमिलेमा'], body: [
        ['Check the vehicle when you collect it. If something is wrong with the work, call us or bring the vehicle back as soon as you notice, so that we can look at it with you.', 'गाडी लिँदा राम्ररी जाँच्नुहोस्। काममा केही नमिलेको भए थाहा पाउनेबित्तिकै फोन गर्नुहोस् वा गाडी ल्याउनुहोस्, हामी तपाईंसँगै हेर्छौँ।']
      ] },
      { h: ['Using this website', 'वेबसाइटको प्रयोग'], body: [
        ['Our name, logo, text, photos and videos may not be used for another business without our permission. The van and car pictures that you can press belong to the photographers named below them, and follow the licence linked there.', 'हाम्रो नाम, लोगो, लेख, फोटो र भिडियो हाम्रो अनुमतिबिना अर्को व्यवसायका लागि प्रयोग गर्न पाइँदैन। थिच्न मिल्ने भ्यान र कारका फोटो तिनको तल नाम लेखिएका फोटोग्राफरका हुन्, र त्यहीँ दिइएको लाइसेन्स लागू हुन्छ।'],
        ['Please do not make false bookings, or try to break into or overload the site. We try to keep everything here correct, but mistakes can happen.', 'झूटो बुकिङ नगर्नुहोस्, र साइट ह्याक वा अवरुद्ध गर्ने प्रयास नगर्नुहोस्। हामी यहाँका सबै कुरा सही राख्ने प्रयास गर्छौँ, तर गल्ती हुन सक्छ।'],
        ['Links to other sites, such as WhatsApp, Google Maps, Facebook, TikTok and YouTube, follow those companies’ own terms.', 'ह्वाट्सएप, गुगल म्याप, फेसबुक, टिकटक र युट्युबजस्ता अन्य साइटमा तिनकै सर्त लागू हुन्छन्।']
      ] },
      { h: ['Law', 'कानुन'], body: [
        ['The laws of Nepal apply to these terms. Nothing here takes away the rights you have as a consumer under those laws.', 'यी सर्तमा नेपालको कानुन लागू हुन्छ। यहाँ लेखिएको कुनै कुराले उपभोक्ताका रूपमा तपाईंलाई कानुनले दिएको अधिकार घटाउँदैन।']
      ] },
      { h: ['Changes to this page', 'यस पेजमा परिवर्तन'], body: [
        ['We may update these terms. The version on this page when you book is the one that applies to that booking.', 'हामी यी सर्त अपडेट गर्न सक्छौँ। तपाईंले बुक गर्दा यस पेजमा जे लेखिएको हुन्छ, त्यो बुकिङमा त्यही लागू हुन्छ।']
      ] }
    ]
  }
};
