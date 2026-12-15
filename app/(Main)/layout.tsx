import { AlertsDrawer } from '@/components/block/Alerts/AlertsDrawer';
import { Sidebar } from '@/components/block/Layout/Sidebar';
import { Topbar } from '@/components/block/Layout/Topbar';
import { AlertsProvider } from '@/context/alerts';
import { SiteProvider } from '@/context/site';

export default function MainLayout({ children }: TChildren) {
  return (
    <SiteProvider>
      <AlertsProvider>
        <div className='flex h-screen overflow-hidden'>
          <Sidebar />

          <div className='flex min-w-0 flex-1 flex-col'>
            <Topbar />
            <main className='flex-1 overflow-y-auto bg-surface px-6 pb-6 pt-[26px]'>{children}</main>
          </div>

          <AlertsDrawer />
        </div>
      </AlertsProvider>
    </SiteProvider>
  );
}
