import type { Metadata } from 'next';
import { exhibits } from '@/lib/exhibition';
import GalleryExperience from './gallery-experience';

export const metadata: Metadata = {
  title: 'Dáng đất, sắc men · Triển lãm Bát Tràng | vCraft',
  description: `Khám phá ${exhibits.length} hiện vật gốm của nghệ nhân Vũ Đức Thắng từ Bát Tràng Museum trong triển lãm 3D.`,
};

export default function ExhibitionPage() {
  return <GalleryExperience exhibits={exhibits} />;
}
