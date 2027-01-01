import { t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';

const VAN = 'https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(side),_Batu_City.jpg';
const CAR = 'https://commons.wikimedia.org/wiki/File:Hyundai_creta_2024_ban_tieu_chuan.jpg';

/** The photos' licence asks for this line wherever the vehicles are shown. */
export const Credit = ({ lang }: { lang: Lang }) => (
  <p className="credit"><span>{t(lang, 'vanPhoto')}</span> <a href={VAN} target="_blank" rel="noopener">Alex Neman</a>, <a href={CAR} target="_blank" rel="noopener">Blemo25</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a> <span>{t(lang, 'vanEdited')}</span></p>
);
