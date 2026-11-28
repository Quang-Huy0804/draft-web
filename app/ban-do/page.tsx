import type { Metadata } from 'next';
import SiteHeader from '@/components/site-header';
import VillageMap from '@/components/village-map';
import styles from './map-page.module.css';

export const metadata: Metadata = {
  title: 'Bản đồ làng nghề | vCraft',
  description: 'Khám phá các xưởng gốm Bát Tràng trên bản đồ làng nghề.',
};

export default function MapPage() {
  return (
    <div className={`home-page ${styles.page}`}>
      <SiteHeader active="map" />
      <main className={styles.main} aria-label="Bản đồ làng nghề">
        <VillageMap />
      </main>
    </div>
  );
}
