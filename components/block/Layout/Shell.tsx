'use client';

import { useState } from 'react';
import { AlertsDrawer } from '@/components/block/Alerts/AlertsDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export const Shell = ({ children }: TChildren) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className='flex h-screen overflow-hidden'>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className='flex min-w-0 flex-1 flex-col'>
        <Topbar />
        <main className='flex-1 overflow-y-auto bg-surface px-6 py-6'>{children}</main>
      </div>

      <AlertsDrawer />
    </div>
  );
};
