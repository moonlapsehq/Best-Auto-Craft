// One plate gets written many ways: "GA 1 KHA 0042", "ga-1-kha-42", "ग १ ख ००४२".
// plateKey gives them all the same key, which is what vehicles are stored and looked up by.

const CONSONANTS: Record<string, string> = {
  क: 'K', ख: 'KH', ग: 'G', घ: 'GH', ङ: 'NG', च: 'CH', छ: 'CHH', ज: 'J', झ: 'JH', ञ: 'YN', ट: 'T', ठ: 'TH', ड: 'D', ढ: 'DH', ण: 'N',
  त: 'T', थ: 'TH', द: 'D', ध: 'DH', न: 'N', प: 'P', फ: 'PH', ब: 'B', भ: 'BH', म: 'M', य: 'Y', र: 'R', ल: 'L', व: 'W', श: 'SH', ष: 'SH', स: 'S', ह: 'H'
};
const VOWEL_SIGNS: Record<string, string> = { 'ा': 'A', 'ि': 'I', 'ी': 'I', 'ु': 'U', 'ू': 'U', 'े': 'E', 'ै': 'AI', 'ो': 'O', 'ौ': 'AU', '्': '' };

export const latinDigits = (s: string) => s.replace(/[०-९]/g, c => String(c.charCodeAt(0) - 0x966));

export function plateKey(plate: string): string {
  const chars = [...latinDigits(plate.normalize('NFC'))];
  let out = '';
  chars.forEach((c, i) => {
    if (CONSONANTS[c]) out += CONSONANTS[c] + (chars[i + 1] in VOWEL_SIGNS ? '' : 'A');
    else out += VOWEL_SIGNS[c] ?? c;
  });
  return out.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/\d+/g, n => n.replace(/^0+(?=\d)/, ''));
}

/** As shown to people: tidy spacing, capitals. */
export const tidyPlate = (plate: string) => plate.trim().replace(/\s+/g, ' ').toUpperCase();

/** A usable plate has letters or a word in it, and a number. */
export const validPlate = (plate: string) => { const k = plateKey(plate); return /\d/.test(k) && k.length >= 3 && plate.length <= 30; };
