import type { Metadata } from 'next';
import { IBM_Plex_Sans } from 'next/font/google';
import { preload } from 'react-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/auth';
import { SplashGate } from '@/components/shared/SplashScreen/SplashGate';
import { QueryProvider } from '@/context/query';
import './globals.css';

const plex = IBM_Plex_Sans({
  variable: '--font-plex',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Crowd Management System',
  description: 'Live occupancy, footfall, dwell time and entry records for your venues.',
};

export default function RootLayout({ children }: TChildren) {
  // Start downloading the splash and sidebar background before the page asks for it
  preload('/assets/img/sidebar-wrapper.webp', { as: 'image' });

  return (
    <html lang='en'>
      <body className={`${plex.variable} font-sans antialiased`}>
        <QueryProvider>
          <SplashGate />
        <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
        <Toaster position='top-right' richColors />
      </body>
    </html>
  );
}
