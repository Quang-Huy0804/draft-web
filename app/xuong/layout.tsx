import type { Metadata } from 'next';
import WorkshopShell from '@/components/artisan/workshop-shell';
import { WorkshopProvider } from '@/components/artisan/workshop-provider';

export const metadata: Metadata = { title: { default: 'Không gian nghệ nhân | vCraft', template: '%s | Xưởng vCraft' }, robots: { index: false, follow: false } };
export default function WorkshopLayout({ children }: { children: React.ReactNode }) {
  return <WorkshopProvider><WorkshopShell>{children}</WorkshopShell></WorkshopProvider>;
}
