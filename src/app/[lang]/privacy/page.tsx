import { LegalPage, legalMeta } from '@/components/LegalPage.tsx';
import type { Lang } from '@/content/types.ts';

type Props = { params: Promise<{ lang: Lang }> };

export const generateMetadata = async ({ params }: Props) => legalMeta((await params).lang, '/privacy');
export default async function Privacy({ params }: Props) { return <LegalPage lang={(await params).lang} path="/privacy" />; }
