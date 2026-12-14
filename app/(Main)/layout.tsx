import { Shell } from '@/components/block/Layout/Shell';
import { AlertsProvider } from '@/context/alerts';
import { SiteProvider } from '@/context/site';

export default function MainLayout({ children }: TChildren) {
  return (
    <SiteProvider>
      <AlertsProvider>
        <Shell>{children}</Shell>
      </AlertsProvider>
    </SiteProvider>
  );
}
